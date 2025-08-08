#backend>core>urls.py
from django.urls import path, include
from .views import my_profile
from rest_framework.routers import DefaultRouter
from core.views import (
    MyTokenView,
    TechnicianRegistrationView,
    ServiceRequestViewSet,
    AvailabilitySlotViewSet
)

router = DefaultRouter()
router.register(r'service-requests', ServiceRequestViewSet, basename='service-requests')
router.register(r'availability-slots', AvailabilitySlotViewSet, basename='availability-slots')

urlpatterns = [
    path('auth/jwt/create/', MyTokenView.as_view(), name='jwt-create'),  # ✅ Correct view
    path('register/technician/', TechnicianRegistrationView.as_view(), name='technician-register'),
    path('', include('djoser.urls')),
    path('', include('djoser.urls.jwt')),  # ✅ Djoser fallback
    path('', include(router.urls)),
    path('/my-profile/', my_profile),
]
