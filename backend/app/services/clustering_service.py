import pandas as pd
import numpy as np
from sklearn.cluster import KMeans, DBSCAN
from sklearn.preprocessing import StandardScaler
from fastapi import UploadFile
from app.models.cluster_models import ClusterResponse  # ← نضيف الـ import

async def perform_clustering(
    file: UploadFile,
    algorithm: str = "kmeans",
    n_clusters: int = 3,
    eps: float = 0.5,
    min_samples: int = 5
):
    # Read CSV file
    df = pd.read_csv(file.file)
    
    # Validate data
    if df.empty:
        return {"error": "CSV file is empty"}
    
    # Select numeric columns
    numeric_columns = df.select_dtypes(include=[np.number]).columns
    if len(numeric_columns) < 2:
        return {"error": "Need at least 2 numeric columns for clustering"}
    
    # Prepare data
    X = df[numeric_columns].fillna(0)
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Apply clustering algorithm
    if algorithm == "kmeans":
        model = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    elif algorithm == "dbscan":
        model = DBSCAN(eps=eps, min_samples=min_samples)
    else:
        return {"error": "Unsupported algorithm"}
    
    clusters = model.fit_predict(X_scaled)
    df['cluster'] = clusters
    
    # Calculate cluster statistics
    cluster_stats = {}
    for cluster_id in set(clusters):
        cluster_data = df[df['cluster'] == cluster_id]
        cluster_stats[int(cluster_id)] = {
            "size": len(cluster_data),
            "features": {
                col: {
                    "mean": float(cluster_data[col].mean()),
                    "std": float(cluster_data[col].std())
                } for col in numeric_columns
            }
        }
    
    # Return as ClusterResponse model
    return ClusterResponse(
        success=True,
        data=df.head(100).to_dict(orient='records'),  # Limit for performance
        clusters=clusters.tolist(),
        statistics={
            "total_customers": len(df),
            "clusters_found": len(set(clusters)),
            "columns_used": list(numeric_columns),
            "cluster_details": cluster_stats
        },
        algorithm_used=algorithm
    )