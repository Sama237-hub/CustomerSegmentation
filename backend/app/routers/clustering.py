from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.clustering_service import perform_clustering
from app.models.cluster_models import ClusterResponse, ErrorResponse  # ← نضيف الـ import

router = APIRouter()

@router.post(
    "/upload-and-cluster",
    response_model=ClusterResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}}
)
async def upload_and_cluster(
    file: UploadFile = File(...),
    algorithm: str = "kmeans",
    n_clusters: int = 3,
    eps: float = 0.5,
    min_samples: int = 5
):
    # Validate file type
    if not file.filename.endswith('.csv'):
        raise HTTPException(400, detail="Only CSV files are supported")
    
    try:
        result = await perform_clustering(
            file=file,
            algorithm=algorithm,
            n_clusters=n_clusters,
            eps=eps,
            min_samples=min_samples
        )
        return result
    except Exception as e:
        raise HTTPException(500, detail=f"Clustering failed: {str(e)}")