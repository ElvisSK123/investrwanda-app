
import React from 'react';
import { useNavigate } from 'react-router-dom';
import CreateListingView from './components/CreateListingView';

const CreateListing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <CreateListingView onBack={() => navigate('/founder/dashboard')} />
    </div>
  );
};

export default CreateListing;
