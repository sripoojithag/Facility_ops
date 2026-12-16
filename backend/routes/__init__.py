"""Routes package for Agentic FacilityOps AI Platform."""
from .energy_routes import handle_energy_get, handle_energy_post
from .maintenance_routes import handle_maintenance_get, handle_maintenance_post
from .kaggle_routes import handle_kaggle_get, handle_kaggle_post
from .occupancy_routes import handle_occupancy_get, handle_occupancy_post
from .security_routes import handle_security_get, handle_security_post
from .cost_routes import handle_cost_get, handle_cost_post
from .intelligence_routes import handle_intelligence_get, handle_intelligence_post

__all__ = [
    "handle_energy_get",
    "handle_energy_post",
    "handle_maintenance_get",
    "handle_maintenance_post",
    "handle_kaggle_get",
    "handle_kaggle_post",
    "handle_occupancy_get",
    "handle_occupancy_post",
    "handle_security_get",
    "handle_security_post",
    "handle_cost_get",
    "handle_cost_post",
    "handle_intelligence_get",
    "handle_intelligence_post",
]
