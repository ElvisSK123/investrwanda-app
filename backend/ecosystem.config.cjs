module.exports = {
    apps: [
        {
            name: 'investrwanda-backend',
            script: 'index.js',
            cwd: __dirname,
            env: {
                NODE_ENV: 'production',
                PORT: 5000
            }
        }
    ]
};
