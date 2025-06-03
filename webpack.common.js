const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const { InjectManifest } = require('workbox-webpack-plugin');

module.exports = {
  entry: './src/scripts/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].bundle.js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.(png|jpg|jpeg|gif|ico)$/,
        type: 'asset/resource',
        generator: {
          filename: 'assets/[name][ext]',
        },
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
      filename: 'index.html',
    }),
    new CopyWebpackPlugin({
      patterns: [
        { from: 'src/styles/styles.css', to: 'styles.css' },
        { from: 'src/public/images/logo.png', to: 'logo.png' },
        { from: 'src/public/images/plus-circle-96.png', to: 'plus-circle-96.png' },
        { from: 'src/public/favicon.png', to: 'favicon.png' },
        { from: 'src/public/manifest.json', to: 'manifest.json' },
        { from: 'src/offline.html', to: 'offline.html' },
      ],
    }),
    new InjectManifest({
      swSrc: './src/public/service-worker.js',
      swDest: 'service-worker.js',
      exclude: [
        /\.map$/,
        /manifest\.json$/,
      ],
    }),
  ],
};