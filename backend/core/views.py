from django.db.models import Q
from rest_framework import viewsets, permissions, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import CustomUser, ServiceRequest, AvailabilitySlot
from .serializers import (
    CustomUserCreateSerializer,
    ServiceRequestSerializer,
    AvailabilitySlotSerializer,
    MyTokenObtainPairSerializer
)

# --------------------------------------
# ✅ JWT Token View (injects role/username)
# --------------------------------------
class MyTokenView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

# --------------------------------------
# ✅ Technician Registration View (forced role)
# --------------------------------------
class TechnicianRegistrationView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data.copy()
        data["role"] = "technician"
        s = CustomUserCreateSerializer(data=data)
        if s.is_valid():
            s.save()
            return Response(s.data, status=status.HTTP_201_CREATED)
        return Response(s.errors, status=status.HTTP_400_BAD_REQUEST)

# --------------------------------------
# ✅ Service Request ViewSet (Customer, Technician, Admin)
# --------------------------------------
class ServiceRequestViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = ServiceRequest.objects.all().order_by("-created_at")

        status_param = self.request.query_params.get("status")
        if status_param:
            qs = qs.filter(status=status_param)

        if user.role == "customer":
            return qs.filter(customer=user)

        if user.role == "technician":
            # PENDING not declined by me
            pending = qs.filter(status="PENDING").exclude(declined_by=user)
            # Anything assigned to me
            mine = qs.filter(technician=user)
            return (pending | mine).distinct().order_by("-created_at")

        # Admin/staff
        return qs

    def perform_create(self, serializer):
        user = self.request.user
        if user.role != "customer":
            raise PermissionDenied("Only customers can create service requests.")
        serializer.save(customer=user, status="PENDING")

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def assign(self, request, pk=None):
        """✅ Admin assigns technician + slot"""
        if request.user.role != "admin":
            return Response({"error": "Only admins can assign."}, status=403)

        sr = self.get_object()
        tech_id = request.data.get("technician_id")
        slot = request.data.get("time_slot")

        if not tech_id or not slot:
            return Response({"error": "Technician and slot are required."}, status=400)

        try:
            tech = CustomUser.objects.get(id=tech_id, role='technician')
        except CustomUser.DoesNotExist:
            return Response({"error": "Technician not found."}, status=404)

        if slot not in sr.available_slots:
            return Response({"error": "Invalid slot."}, status=400)

        sr.technician = tech
        sr.chosen_slot = slot
        sr.assigned_by_admin = True
        sr.status = "PENDING"
        sr.save()

        return Response(ServiceRequestSerializer(sr).data)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def accept(self, request, pk=None):
        """✅ Technician accepts request (only if assigned by admin)"""
        sr = self.get_object()

        if request.user.role != "technician":
            return Response({"error": "Only technicians can accept."}, status=403)

        if not sr.assigned_by_admin or sr.technician != request.user:
            return Response({"error": "This request wasn't assigned to you by admin."}, status=400)

        sr.status = "ACCEPTED"
        sr.save()

        return Response(ServiceRequestSerializer(sr).data)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def decline(self, request, pk=None):
        """✅ Technician declines request (must give reason if admin-assigned)"""
        sr = self.get_object()

        if request.user.role != "technician":
            return Response({"error": "Only technicians can decline."}, status=403)

        reason = request.data.get("reason", "").strip()
        if sr.assigned_by_admin and not reason:
            return Response({"error": "Decline reason is required."}, status=400)

        sr.status = "DECLINED"
        sr.declined_by.add(request.user)
        sr.decline_reason = reason
        sr.save()

        return Response({"detail": "Request declined."})
    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def complete(self, request, pk=None):
        """✅ Technician marks request as COMPLETED"""
        sr = self.get_object()

        if request.user.role != "technician":
            return Response({"error": "Only technicians can complete requests."}, status=403)

        if sr.technician != request.user:
            return Response({"error": "You are not assigned to this request."}, status=403)

        if sr.status != "ACCEPTED":
            return Response({"error": "Only accepted requests can be completed."}, status=400)

        sr.status = "COMPLETED"
        sr.save()

        return Response(ServiceRequestSerializer(sr).data, status=200)

    
# --------------------------------------
# ✅ Availability Slot ViewSet
# --------------------------------------
class AvailabilitySlotViewSet(viewsets.ModelViewSet):
    serializer_class = AvailabilitySlotSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ["technician__username", "date"]

    def get_queryset(self):
        user = self.request.user
        if user.role == "technician":
            return AvailabilitySlot.objects.filter(technician=user).order_by("date", "start_time")
        return AvailabilitySlot.objects.all().order_by("date", "start_time")

    def perform_create(self, serializer):
        if self.request.user.role != "technician":
            raise PermissionDenied("Only technicians can create availability slots.")
        serializer.save(technician=self.request.user)

# --------------------------------------
# ✅ Logged-in User Profile
# --------------------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_profile(request):
    serializer = CustomUserCreateSerializer(request.user)
    return Response(serializer.data)
