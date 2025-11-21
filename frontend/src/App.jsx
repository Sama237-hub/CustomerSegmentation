import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, Cell } from 'recharts';
import { Download, Moon, Sun, Upload, Users, PieChart as PieIcon, BarChart3, ScatterChart as ScatterIcon } from 'lucide-react';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [algorithm, setAlgorithm] = useState('kmeans');
  const [nClusters, setNClusters] = useState(3);
  const [eps, setEps] = useState(0.5);
  const [minSamples, setMinSamples] = useState(5);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // توجيه تلقائي لل dark mode
 // بدل الـ useEffect الحالي
    useEffect(() => {
      if (darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    }, [darkMode]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a CSV file');
      return;
    }

    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('algorithm', algorithm);
    formData.append('n_clusters', nClusters.toString());
    formData.append('eps', eps.toString());
    formData.append('min_samples', minSamples.toString());

    try {
      const response = await fetch('/api/upload-and-cluster', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.success) {
        setResults(data);
        setActiveTab('overview');
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (error) {
      setError('Network error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Function to generate color based on cluster ID
  const getClusterColor = (clusterId) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    return colors[Math.abs(clusterId) % colors.length];
  };

  // Prepare data for Recharts
  const prepareChartData = () => {
    if (!results) return [];
    
    return Object.entries(results.statistics.cluster_details).map(([clusterId, details]) => ({
      name: `Cluster ${clusterId}`,
      value: details.size,
      clusterId: parseInt(clusterId),
      color: getClusterColor(clusterId)
    }));
  };

  const prepareBarData = () => {
    if (!results) return [];
    
    return Object.entries(results.statistics.cluster_details).map(([clusterId, details]) => ({
      name: `Cluster ${clusterId}`,
      customers: details.size,
      color: getClusterColor(clusterId)
    }));
  };

  const prepareScatterData = () => {
    if (!results || results.statistics.columns_used.length < 2) return [];
    
    const firstFeature = results.statistics.columns_used[0];
    const secondFeature = results.statistics.columns_used[1];
    
    return results.data.slice(0, 100).map(row => ({
      x: row[firstFeature] || 0,
      y: row[secondFeature] || 0,
      cluster: row.cluster,
      color: getClusterColor(row.cluster)
    }));
  };

  // Export functionality
  const exportResults = () => {
    if (!results) return;
    
    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `customer-segmentation-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      {/* Header */}
      <motion.header 
        className="app-header"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="header-content">
          <div className="header-title">
            <h1> Customer Segmentation Pro</h1>
            <p>Advanced ML-powered customer insights and analytics</p>
          </div>
          <div className="header-actions">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </motion.button>
          </div>
        </div>
      </motion.header>

      <main className="app-main">
        {/* Upload Section */}
        <motion.section
          className="upload-section"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <Upload className="section-icon" />
            <h2>Data Upload</h2>
          </div>
          
          <form onSubmit={handleUpload} className="upload-form">
            <div className="form-grid">
              <div className="form-group">
                <label>📁 CSV File</label>
                <motion.input
                  whileFocus={{ scale: 1.02 }}
                  type="file"
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files[0])}
                  required
                />
              </div>

              <div className="form-group">
                <label>⚙️ Algorithm</label>
                <motion.select 
                  whileFocus={{ scale: 1.02 }}
                  value={algorithm} 
                  onChange={(e) => setAlgorithm(e.target.value)}
                >
                  <option value="kmeans">K-Means Clustering</option>
                  <option value="dbscan">DBSCAN Clustering</option>
                </motion.select>
              </div>

              {algorithm === 'kmeans' && (
                <div className="form-group">
                  <label>🔢 Number of Clusters</label>
                  <motion.input
                    whileFocus={{ scale: 1.02 }}
                    type="number"
                    min="2"
                    max="10"
                    value={nClusters}
                    onChange={(e) => setNClusters(parseInt(e.target.value))}
                  />
                </div>
              )}

              {algorithm === 'dbscan' && (
                <>
                  <div className="form-group">
                    <label>📏 EPS Value</label>
                    <motion.input
                      whileFocus={{ scale: 1.02 }}
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="2.0"
                      value={eps}
                      onChange={(e) => setEps(parseFloat(e.target.value))}
                    />
                  </div>
                  <div className="form-group">
                    <label>👥 Min Samples</label>
                    <motion.input
                      whileFocus={{ scale: 1.02 }}
                      type="number"
                      min="2"
                      max="20"
                      value={minSamples}
                      onChange={(e) => setMinSamples(parseInt(e.target.value))}
                    />
                  </div>
                </>
              )}
            </div>

            {error && (
              <motion.div 
                className="error-message"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                {error}
              </motion.div>
            )}

            <motion.button 
              type="submit" 
              disabled={loading} 
              className="upload-btn"
              whileHover={{ scale: loading ? 1 : 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {loading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="loading-spinner"
                  />
                  Processing...
                </>
              ) : (
                <>
                  <Upload size={20} />
                  Upload and Analyze
                </>
              )}
            </motion.button>
          </form>
        </motion.section>

        {/* Results Section */}
        <AnimatePresence>
          {results && (
            <motion.section
              className="results-section"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ duration: 0.5 }}
            >
              <div className="section-header">
                <div className="section-title">
                  <Users className="section-icon" />
                  <h2>Analysis Results</h2>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="export-btn"
                  onClick={exportResults}
                >
                  <Download size={16} />
                  Export Results
                </motion.button>
              </div>

              {/* Navigation Tabs */}
              <div className="results-tabs">
                {['overview', 'visualizations', 'profiles', 'data'].map(tab => (
                  <motion.button
                    key={tab}
                    className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {tab === 'overview' && <Users size={16} />}
                    {tab === 'visualizations' && <BarChart3 size={16} />}
                    {tab === 'profiles' && <PieIcon size={16} />}
                    {tab === 'data' && <ScatterIcon size={16} />}
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </motion.button>
                ))}
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  className="tab-content"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Overview Tab */}
                  {activeTab === 'overview' && (
                    <motion.div
                      variants={containerVariants}
                      initial="hidden"
                      animate="visible"
                      className="overview-grid"
                    >
                      <motion.div variants={itemVariants} className="stat-card primary">
                        <h3>Total Customers</h3>
                        <p className="stat-number">{results.statistics.total_customers}</p>
                        <p className="stat-desc">Analyzed records</p>
                      </motion.div>

                      <motion.div variants={itemVariants} className="stat-card success">
                        <h3>Clusters Found</h3>
                        <p className="stat-number">{results.statistics.clusters_found}</p>
                        <p className="stat-desc">Customer segments</p>
                      </motion.div>

                      <motion.div variants={itemVariants} className="stat-card warning">
                        <h3>Algorithm</h3>
                        <p className="stat-algorithm">{results.algorithm_used.toUpperCase()}</p>
                        <p className="stat-desc">ML method used</p>
                      </motion.div>

                      <motion.div variants={itemVariants} className="stat-card info">
                        <h3>Features Used</h3>
                        <p className="stat-number">{results.statistics.columns_used.length}</p>
                        <p className="stat-desc">Analysis dimensions</p>
                      </motion.div>
                    </motion.div>
                  )}

                  {/* Visualizations Tab */}
                  {activeTab === 'visualizations' && (
                    <div className="visualizations-grid">
                      <motion.div
                        className="chart-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        <h4>Cluster Distribution</h4>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={prepareChartData()}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {prepareChartData().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </motion.div>

                      <motion.div
                        className="chart-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <h4>Cluster Sizes</h4>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={prepareBarData()}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="customers" name="Number of Customers">
                              {prepareBarData().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </motion.div>

                      {results.statistics.columns_used.length >= 2 && (
                        <motion.div
                          className="chart-card full-width"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          <h4>Customer Distribution</h4>
                          <ResponsiveContainer width="100%" height={400}>
                            <ScatterChart
                              margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                            >
                              <CartesianGrid />
                              <XAxis 
                                type="number" 
                                dataKey="x" 
                                name={results.statistics.columns_used[0]}
                              />
                              <YAxis 
                                type="number" 
                                dataKey="y" 
                                name={results.statistics.columns_used[1]}
                              />
                              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                              <Scatter name="Customers" data={prepareScatterData()}>
                                {prepareScatterData().map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Scatter>
                            </ScatterChart>
                          </ResponsiveContainer>
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* Profiles Tab */}
                  {activeTab === 'profiles' && (
                    <motion.div
                      className="profiles-grid"
                      variants={containerVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      {Object.entries(results.statistics.cluster_details).map(([clusterId, details]) => (
                        <motion.div
                          key={clusterId}
                          className="profile-card"
                          variants={itemVariants}
                          whileHover={{ y: -5 }}
                        >
                          <div 
                            className="profile-header"
                            style={{ backgroundColor: getClusterColor(clusterId) }}
                          >
                            <h3>Segment {clusterId}</h3>
                            <span className="profile-size">{details.size} customers</span>
                          </div>
                          <div className="profile-body">
                            <div className="profile-stats">
                              <div className="profile-stat">
                                <span className="stat-label">Market Share</span>
                                <span className="stat-value">
                                  {((details.size / results.statistics.total_customers) * 100).toFixed(1)}%
                                </span>
                              </div>
                            </div>
                            <div className="profile-features">
                              <h4>Key Metrics</h4>
                              {Object.entries(details.features).slice(0, 3).map(([feature, stats]) => (
                                <div key={feature} className="feature-item">
                                  <span className="feature-name">{feature}</span>
                                  <div className="feature-values">
                                    <span className="feature-mean">${stats.mean.toFixed(0)}</span>
                                    <span className="feature-std">±${stats.std.toFixed(0)}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}

                  {/* Data Tab */}
                  {activeTab === 'data' && (
                    <motion.div
                      className="data-section"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      <div className="table-container">
                        <table className="modern-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              {results.statistics.columns_used.slice(0, 5).map(col => (
                                <th key={col}>{col}</th>
                              ))}
                              <th>Segment</th>
                            </tr>
                          </thead>
                          <tbody>
                            {results.data.slice(0, 10).map((row, index) => (
                              <motion.tr
                                key={index}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className="data-row"
                              >
                                <td className="row-number">{index + 1}</td>
                                {results.statistics.columns_used.slice(0, 5).map(col => (
                                  <td key={col} className="numeric-cell">
                                    {typeof row[col] === 'number' ? row[col].toLocaleString() : row[col]}
                                  </td>
                                ))}
                                <td>
                                  <span 
                                    className="segment-badge"
                                    style={{ 
                                      backgroundColor: `${getClusterColor(row.cluster)}20`,
                                      color: getClusterColor(row.cluster),
                                      border: `1px solid ${getClusterColor(row.cluster)}`
                                    }}
                                  >
                                    Segment {row.cluster}
                                  </span>
                                </td>
                              </motion.tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <motion.footer 
        className="app-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p>Built with ❤️ using React, FastAPI & Machine Learning</p>
      </motion.footer>
    </div>
  );
}

export default App;