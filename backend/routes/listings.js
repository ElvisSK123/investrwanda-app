const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireOwnership } = require('../middleware/auth');

/**
 * GET /api/listings
 * Get all listings with optional filters
 * Query params: category, investmentType, status, search
 */
router.get('/', async (req, res) => {
  const { category, investmentType, status, search } = req.query;

  try {
    const pool = req.app.get('db');

    // Auto-heal: backfill founder_id on listings that are missing it
    pool.query(`
      UPDATE listings SET founder_id = COALESCE(
        (SELECT id FROM users WHERE email = listings.founder_email LIMIT 1),
        (SELECT id FROM users WHERE email = 'investrwanda@gmail.com' LIMIT 1)
      ) WHERE founder_id IS NULL
    `).catch(err => console.error('Auto-heal founder_id failed:', err));

    let query = `
      SELECT 
        l.*,
        COALESCE(
          l.founder_id,
          (SELECT u.id FROM users u WHERE u.email = l.founder_email LIMIT 1),
          (SELECT u.id FROM users u WHERE u.email = 'investrwanda@gmail.com' LIMIT 1)
        ) as founder_id,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', li.id,
              'url', li.image_url,
              'isPrimary', li.is_primary
            )
          ) FILTER (WHERE li.id IS NOT NULL),
          '[]'
        ) as images,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', ld.id,
              'type', ld.document_type,
              'url', ld.document_url,
              'fileName', ld.file_name,
              'fileSize', ld.file_size
            )
          ) FILTER (WHERE ld.id IS NOT NULL),
          '[]'
        ) as documents,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'name', ltm.name,
              'role', ltm.role,
              'avatar', ltm.image_url,
              'bio', ltm.experience
            )
          ) FILTER (WHERE ltm.id IS NOT NULL),
          '[]'
        ) as team
      FROM listings l
      LEFT JOIN listing_images li ON l.id = li.listing_id
      LEFT JOIN listing_documents ld ON l.id = ld.listing_id
      LEFT JOIN listing_team_members ltm ON l.id = ltm.listing_id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 1;

    if (category) {
      query += ` AND l.category = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    if (investmentType) {
      query += ` AND l.investment_type = $${paramCount}`;
      params.push(investmentType);
      paramCount++;
    }

    if (status) {
      if (status === 'Approved') {
        query += ` AND l.status IN ('Approved', 'Published')`;
      } else {
        query += ` AND l.status = $${paramCount}`;
        params.push(status);
        paramCount++;
      }
    } else {
      // By default, exclude Draft listings from public/investor views
      query += ` AND l.status != 'Draft'`;
    }

    if (search) {
      query += ` AND (l.title ILIKE $${paramCount} OR l.description ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    query += ` GROUP BY l.id ORDER BY l.created_at DESC`;

    const result = await pool.query(query, params);

    res.json({
      success: true,
      count: result.rows.length,
      listings: result.rows
    });
  } catch (error) {
    console.error('Error fetching listings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching listings',
      error: error.message
    });
  }
});

/**
 * GET /api/listings/:id
 * Get a single listing by ID
 */
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const pool = req.app.get('db');

    const query = `
      SELECT 
        l.*,
        COALESCE(
          l.founder_id,
          (SELECT u.id FROM users u WHERE u.email = l.founder_email LIMIT 1),
          (SELECT u.id FROM users u WHERE u.email = 'investrwanda@gmail.com' LIMIT 1)
        ) as founder_id,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', li.id,
              'url', li.image_url,
              'isPrimary', li.is_primary
            )
          ) FILTER (WHERE li.id IS NOT NULL),
          '[]'
        ) as images,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', ld.id,
              'type', ld.document_type,
              'url', ld.document_url,
              'fileName', ld.file_name,
              'fileSize', ld.file_size
            )
          ) FILTER (WHERE ld.id IS NOT NULL),
          '[]'
        ) as documents,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'name', ltm.name,
              'role', ltm.role,
              'avatar', ltm.image_url,
              'bio', ltm.experience
            )
          ) FILTER (WHERE ltm.id IS NOT NULL),
          '[]'
        ) as team
      FROM listings l
      LEFT JOIN listing_images li ON l.id = li.listing_id
      LEFT JOIN listing_documents ld ON l.id = ld.listing_id
      LEFT JOIN listing_team_members ltm ON l.id = ltm.listing_id
      WHERE l.id = $1
      GROUP BY l.id
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    res.json({
      success: true,
      listing: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching listing:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching listing',
      error: error.message
    });
  }
});

/**
 * POST /api/listings/:id/view
 * Increment the view count for a listing
 */
router.post('/:id/view', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = req.app.get('db');
    await pool.query('UPDATE listings SET views = COALESCE(views, 0) + 1 WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error recording view:', error);
    res.status(500).json({ success: false, message: 'Error recording view' });
  }
});

/**
 * POST /api/listings/draft
 * Save a listing as a draft (allows incomplete data)
 */
router.post('/draft', authenticateToken, async (req, res) => {
  const pool = req.app.get('db');

  const {
    title, category, investmentType, description, pitchDescription,
    province, district, sector, cell, village,
    yearEstablished, employees, askingPrice, roi, annualRevenue,
    projectAnalysis, founderId, images, documents, team,
    riskLevel, cityArea, founderName, founderEmail, founderPhone, founderBio,
    pitchVideoUrl, coverImageUrl, businessPlanUrl, fundingNeeded, expectedRoi,
    bankStatementsUrl, financialStatementsUrl,
    problemSolution, valueProposition, competitiveAdvantage, productDescription,
    marketOpportunity, expansionVision, valuation, minimumInvestment, duration,
    financialsGrowth, financialsMargin, financialsForecast, financialsSummary,
    trackRecord, organizationType, organizationName,
    revenueYear1, revenueYear2, revenueYear3, breakEvenTimeline, useOfFunds, reportingFrequency,
    structureType, latitude, longitude,
    timelineMilestone, revenueModel
  } = req.body;

  try {
    await pool.query('BEGIN');

    const listingQuery = `
      INSERT INTO listings (
        title, category, investment_type, description, pitch_description,
        province, district, sector, cell, village,
        year_established, employees, asking_price, roi, annual_revenue,
        project_analysis, founder_id, status,
        risk_level, city_area, founder_name, founder_email, founder_phone, founder_bio,
        pitch_video_url, cover_image_url, business_plan_url, funding_needed, expected_roi,
        bank_statements_url, financial_statements_url,
        problem_solution, solution, value_proposition, competitive_advantage, product_description,
        market_opportunity, expansion_vision, valuation, minimum_investment, investment_duration,
        financials_growth, financials_margin, financials_forecast, financials_summary,
        track_record, organization_type, organization_name,
        revenue_year1, revenue_year2, revenue_year3, break_even_timeline, use_of_funds, reporting_frequency,
        structure_type, latitude, longitude,
        timeline_milestone, revenue_model
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59)
      RETURNING *
    `;

    const listingResult = await pool.query(listingQuery, [
      title || 'Untitled Draft', category, investmentType, description, pitchDescription,
      province, district, sector, cell, village,
      yearEstablished, employees, askingPrice, roi, annualRevenue,
      projectAnalysis, req.user.id, 'Draft',
      riskLevel, cityArea, founderName, founderEmail, founderPhone, founderBio,
      pitchVideoUrl, coverImageUrl, businessPlanUrl, fundingNeeded, expectedRoi,
      bankStatementsUrl, financialStatementsUrl,
      problemSolution, req.body.solution, valueProposition, competitiveAdvantage, productDescription,
      marketOpportunity, expansionVision, valuation, minimumInvestment, duration,
      financialsGrowth, financialsMargin, financialsForecast, financialsSummary,
      trackRecord, organizationType, organizationName,
      req.body.revenueYear1, req.body.revenueYear2, req.body.revenueYear3, req.body.breakEvenTimeline, req.body.useOfFunds, req.body.reportingFrequency,
      req.body.structureType, latitude || null, longitude || null,
      timelineMilestone || null, revenueModel || null
    ]);

    const listingId = listingResult.rows[0].id;

    if (images && Array.isArray(images) && images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        await pool.query(
          'INSERT INTO listing_images (listing_id, image_url, is_primary) VALUES ($1, $2, $3)',
          [listingId, images[i].url, i === 0]
        );
      }
    }

    if (documents && Array.isArray(documents) && documents.length > 0) {
      for (const doc of documents) {
        await pool.query(
          'INSERT INTO listing_documents (listing_id, document_type, document_url, file_name, file_size) VALUES ($1, $2, $3, $4, $5)',
          [listingId, doc.type || 'general', doc.url, doc.fileName, doc.fileSize]
        );
      }
    }

    if (team && Array.isArray(team) && team.length > 0) {
      for (const member of team) {
        await pool.query(
          'INSERT INTO listing_team_members (listing_id, name, role, experience, image_url, skills) VALUES ($1, $2, $3, $4, $5, $6)',
          [listingId, member.name, member.role, member.experience, member.image || member.imageUrl, Array.isArray(member.skills) ? member.skills.join(',') : member.skills]
        );
      }
    }

    await pool.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Draft saved successfully',
      listing: listingResult.rows[0]
    });
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Error saving draft:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving draft',
      error: error.message
    });
  }
});

/**
 * POST /api/listings

 * Create a new listing
 */
router.post('/',
  authenticateToken,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('investmentType').notEmpty().withMessage('Investment type is required'),
  ],
  async (req, res) => {
    const pool = req.app.get('db');
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      title, category, investmentType, description, pitchDescription,
      province, district, sector, cell, village,
      yearEstablished, employees, askingPrice, roi, annualRevenue,
      projectAnalysis, founderId, images, documents, team,
      riskLevel, cityArea, founderName, founderEmail, founderPhone, founderBio,
      pitchVideoUrl, coverImageUrl, businessPlanUrl, fundingNeeded, expectedRoi,
      bankStatementsUrl, financialStatementsUrl,
      problemSolution, valueProposition, competitiveAdvantage, productDescription,
      marketOpportunity, expansionVision, valuation, minimumInvestment, duration,
      financialsGrowth, financialsMargin, financialsForecast, financialsSummary,
      trackRecord, organizationType, organizationName,
      revenueYear1, revenueYear2, revenueYear3, breakEvenTimeline, useOfFunds, reportingFrequency,
      structureType, latitude, longitude,
      timelineMilestone, revenueModel
    } = req.body;

    try {

      // Start transaction
      await pool.query('BEGIN');

      // Insert listing
      const listingQuery = `
        INSERT INTO listings (
          title, category, investment_type, description, pitch_description,
          province, district, sector, cell, village,
          year_established, employees, asking_price, roi, annual_revenue,
          project_analysis, founder_id, status,
          risk_level, city_area, founder_name, founder_email, founder_phone, founder_bio,
          pitch_video_url, cover_image_url, business_plan_url, funding_needed, expected_roi,
          bank_statements_url, financial_statements_url,
          problem_solution, solution, value_proposition, competitive_advantage, product_description,
          market_opportunity, expansion_vision, valuation, minimum_investment, investment_duration,
          financials_growth, financials_margin, financials_forecast, financials_summary,
          track_record, organization_type, organization_name,
          revenue_year1, revenue_year2, revenue_year3, break_even_timeline, use_of_funds, reporting_frequency,
          structure_type, latitude, longitude,
          timeline_milestone, revenue_model
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59)
        RETURNING *
      `;

      const listingResult = await pool.query(listingQuery, [
        title, category, investmentType, description, pitchDescription,
        province, district, sector, cell, village,
        yearEstablished, employees, askingPrice, roi, annualRevenue,
        projectAnalysis, req.user.id, 'Published',
        riskLevel, cityArea, founderName, founderEmail, founderPhone, founderBio,
        pitchVideoUrl, coverImageUrl, businessPlanUrl, fundingNeeded, expectedRoi,
        bankStatementsUrl, financialStatementsUrl,
        problemSolution, req.body.solution, valueProposition, competitiveAdvantage, productDescription,
        marketOpportunity, expansionVision, valuation, minimumInvestment, duration,
        financialsGrowth, financialsMargin, financialsForecast, financialsSummary,
        trackRecord, organizationType, organizationName,
        req.body.revenueYear1, req.body.revenueYear2, req.body.revenueYear3, req.body.breakEvenTimeline, req.body.useOfFunds, req.body.reportingFrequency,
        req.body.structureType, latitude || null, longitude || null,
        timelineMilestone || null, revenueModel || null
      ]);

      const listingId = listingResult.rows[0].id;

      // Insert images if provided
      if (images && Array.isArray(images) && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const imageQuery = `
            INSERT INTO listing_images (listing_id, image_url, is_primary)
            VALUES ($1, $2, $3)
          `;
          await pool.query(imageQuery, [listingId, images[i].url, i === 0]);
        }
      }

      // Insert documents if provided
      if (documents && Array.isArray(documents) && documents.length > 0) {
        for (const doc of documents) {
          const docQuery = `
            INSERT INTO listing_documents (listing_id, document_type, document_url, file_name, file_size)
            VALUES ($1, $2, $3, $4, $5)
          `;
          await pool.query(docQuery, [
            listingId,
            doc.type || 'general',
            doc.url,
            doc.fileName,
            doc.fileSize
          ]);
        }
      }

      // Insert team members if provided
      if (team && Array.isArray(team) && team.length > 0) {
        for (const member of team) {
          const teamQuery = `
            INSERT INTO listing_team_members (listing_id, name, role, experience, image_url, skills)
            VALUES ($1, $2, $3, $4, $5, $6)
          `;
          await pool.query(teamQuery, [
            listingId,
            member.name,
            member.role,
            member.experience,
            member.image || member.imageUrl,
            Array.isArray(member.skills) ? member.skills.join(',') : member.skills
          ]);
        }
      }

      // Commit transaction
      await pool.query('COMMIT');

      res.status(201).json({
        success: true,
        message: 'Listing created successfully',
        listing: listingResult.rows[0]
      });
    } catch (error) {
      await pool.query('ROLLBACK');
      console.error('Error creating listing:', error);
      console.error('Request body was:', JSON.stringify(req.body, null, 2));
      res.status(500).json({
        success: false,
        message: 'Error creating listing',
        error: error.message
      });
    }
  }
);

/**
 * PUT /api/listings/:id
 * Update a listing
 */
router.put('/:id', authenticateToken, requireOwnership('listing'), async (req, res) => {
  const { id } = req.params;
  const {
    title, category, investmentType, description, pitchDescription,
    province, district, sector, cell, village,
    yearEstablished, employees, askingPrice, roi, annualRevenue,
    projectAnalysis, status,
    riskLevel, cityArea, founderName, founderEmail, founderPhone, founderBio,
    pitchVideoUrl, coverImageUrl, businessPlanUrl, fundingNeeded, expectedRoi,
    bankStatementsUrl, financialStatementsUrl,
    problemSolution, valueProposition, competitiveAdvantage, productDescription,
    marketOpportunity, expansionVision, valuation, minimumInvestment, duration,
    financialsGrowth, financialsMargin, financialsForecast, financialsSummary,
    trackRecord, organizationType, organizationName,
    revenueYear1, revenueYear2, revenueYear3, breakEvenTimeline, useOfFunds, reportingFrequency,
    structureType, latitude, longitude,
    timelineMilestone, revenueModel
  } = req.body;

  try {
    const pool = req.app.get('db');

    const query = `
      UPDATE listings SET
        title = COALESCE($1, title),
        category = COALESCE($2, category),
        investment_type = COALESCE($3, investment_type),
        description = COALESCE($4, description),
        pitch_description = COALESCE($5, pitch_description),
        province = COALESCE($6, province),
        district = COALESCE($7, district),
        sector = COALESCE($8, sector),
        cell = COALESCE($9, cell),
        village = COALESCE($10, village),
        year_established = COALESCE($11, year_established),
        employees = COALESCE($12, employees),
        asking_price = COALESCE($13, asking_price),
        roi = COALESCE($14, roi),
        annual_revenue = COALESCE($15, annual_revenue),
        project_analysis = COALESCE($16, project_analysis),
        status = COALESCE($17, status),
        risk_level = COALESCE($18, risk_level),
        city_area = COALESCE($19, city_area),
        founder_name = COALESCE($20, founder_name),
        founder_email = COALESCE($21, founder_email),
        founder_phone = COALESCE($22, founder_phone),
        founder_bio = COALESCE($23, founder_bio),
        pitch_video_url = COALESCE($24, pitch_video_url),
        cover_image_url = COALESCE($25, cover_image_url),
        business_plan_url = COALESCE($26, business_plan_url),
        funding_needed = COALESCE($27, funding_needed),
        expected_roi = COALESCE($28, expected_roi),
        bank_statements_url = COALESCE($29, bank_statements_url),
        financial_statements_url = COALESCE($30, financial_statements_url),
        problem_solution = COALESCE($31, problem_solution),
        solution = COALESCE($32, solution),
        value_proposition = COALESCE($33, value_proposition),
        competitive_advantage = COALESCE($34, competitive_advantage),
        product_description = COALESCE($35, product_description),
        market_opportunity = COALESCE($36, market_opportunity),
        expansion_vision = COALESCE($37, expansion_vision),
        valuation = COALESCE($38, valuation),
        minimum_investment = COALESCE($39, minimum_investment),
        investment_duration = COALESCE($40, investment_duration),
        financials_growth = COALESCE($41, financials_growth),
        financials_margin = COALESCE($42, financials_margin),
        financials_forecast = COALESCE($43, financials_forecast),
        financials_summary = COALESCE($44, financials_summary),
        track_record = COALESCE($45, track_record),
        organization_type = COALESCE($46, organization_type),
        organization_name = COALESCE($47, organization_name),
        revenue_year1 = COALESCE($48, revenue_year1),
        revenue_year2 = COALESCE($49, revenue_year2),
        revenue_year3 = COALESCE($50, revenue_year3),
        break_even_timeline = COALESCE($51, break_even_timeline),
        use_of_funds = COALESCE($52, use_of_funds),
        reporting_frequency = COALESCE($53, reporting_frequency),
        structure_type = COALESCE($54, structure_type),
        timeline_milestone = COALESCE($55, timeline_milestone),
        revenue_model = COALESCE($56, revenue_model),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $57
      RETURNING *
    `;

    const result = await pool.query(query, [
      title, category, investmentType, description, pitchDescription,
      province, district, sector, cell, village,
      yearEstablished, employees, askingPrice, roi, annualRevenue,
      projectAnalysis, status,
      riskLevel, cityArea, founderName, founderEmail, founderPhone, founderBio,
      pitchVideoUrl, coverImageUrl, businessPlanUrl, fundingNeeded, expectedRoi,
      bankStatementsUrl, financialStatementsUrl,
      problemSolution, req.body.solution, valueProposition, competitiveAdvantage, productDescription,
      marketOpportunity, expansionVision, valuation, minimumInvestment, duration,
      financialsGrowth, financialsMargin, financialsForecast, financialsSummary,
      trackRecord, organizationType, organizationName,
      revenueYear1, revenueYear2, revenueYear3, breakEvenTimeline, useOfFunds, reportingFrequency,
      structureType, timelineMilestone, revenueModel, id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Sync images if provided
    const { images } = req.body;
    if (images && Array.isArray(images)) {
      try {
        await pool.query('DELETE FROM listing_images WHERE listing_id = $1', [id]);
        for (let i = 0; i < images.length; i++) {
          await pool.query(
            'INSERT INTO listing_images (listing_id, image_url, is_primary) VALUES ($1, $2, $3)',
            [id, images[i].url, i === 0]
          );
        }
      } catch (err) {
        console.error('Error syncing images during update:', err);
        // We don't fail the whole request because the main listing was updated, 
        // but we log it for debugging.
      }
    }

    res.json({
      success: true,
      message: 'Listing updated successfully',
      listing: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating listing:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating listing',
      error: error.message
    });
  }
});

/**
 * PATCH /api/listings/:id/status
 * Update only the status of a listing
 */
router.patch('/:id/status', authenticateToken, requireOwnership('listing'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required' });
  }

  try {
    const pool = req.app.get('db');
    const result = await pool.query(
      'UPDATE listings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    res.json({ success: true, message: 'Status updated successfully', listing: result.rows[0] });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ success: false, message: 'Error updating status', error: error.message });
  }
});

/**
 * DELETE /api/listings/:id
 * Delete a listing (cascade deletes images and documents)
 */
router.delete('/:id', authenticateToken, requireOwnership('listing'), async (req, res) => {
  const { id } = req.params;

  try {
    const pool = req.app.get('db');

    const result = await pool.query('DELETE FROM listings WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    res.json({
      success: true,
      message: 'Listing deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting listing:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting listing',
      error: error.message
    });
  }
});

/**
 * GET /api/listings/founder/:founderId
 * Get all listings by a specific founder
 */
router.get('/founder/:founderId', async (req, res) => {
  const { founderId } = req.params;

  try {
    const pool = req.app.get('db');

    const query = `
      SELECT 
        l.*,
        COALESCE(
          l.founder_id,
          (SELECT u.id FROM users u WHERE u.email = l.founder_email LIMIT 1),
          (SELECT u.id FROM users u WHERE u.email = 'investrwanda@gmail.com' LIMIT 1)
        ) as founder_id,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', li.id,
              'url', li.image_url,
              'isPrimary', li.is_primary
            )
          ) FILTER (WHERE li.id IS NOT NULL),
          '[]'
        ) as images
      FROM listings l
      LEFT JOIN listing_images li ON l.id = li.listing_id
      WHERE l.founder_id = $1
      GROUP BY l.id
      ORDER BY l.created_at DESC
    `;

    const result = await pool.query(query, [founderId]);

    res.json({
      success: true,
      count: result.rows.length,
      listings: result.rows
    });
  } catch (error) {
    console.error('Error fetching founder listings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching founder listings',
      error: error.message
    });
  }
});

module.exports = router;
