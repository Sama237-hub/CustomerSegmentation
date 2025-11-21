from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class ClusterRequest(BaseModel):
    algorithm: str = "kmeans"
    n_clusters: int = 3
    eps: float = 0.5
    min_samples: int = 5

class FeatureStats(BaseModel):
    mean: float
    std: float

class ClusterStats(BaseModel):
    size: int
    features: Dict[str, FeatureStats]

class ClusterResponse(BaseModel):
    success: bool
    data: List[Dict[str, Any]]
    clusters: List[int]
    statistics: Dict[str, Any]
    algorithm_used: str

class ErrorResponse(BaseModel):
    error: str
    details: Optional[str] = None