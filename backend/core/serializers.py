# core/serializers.py

from rest_framework import serializers
from djoser.serializers import UserCreateSerializer as BaseUserCreateSerializer, UserSerializer as BaseUserSerializer
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import CustomUser, ServiceRequest, AvailabilitySlot

# ---------------------------------------------
# ✅ User Registration Serializer (Djoser Override)
# ---------------------------------------------
class CustomUserCreateSerializer(BaseUserCreateSerializer):
    class Meta(BaseUserCreateSerializer.Meta):
        model = CustomUser
        fields = (
            'id', 'username', 'email', 'password',
            'first_name', 'last_name', 'contact_number', 'role',
            'skills', 'experience',
            'address_line1', 'address_line2', 'city', 'state', 'pincode',
            'latitude', 'longitude'
        )

    def create(self, validated_data):
        role = validated_data.get('role', 'customer').lower()
        user = CustomUser(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            role=role,
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            contact_number=validated_data.get('contact_number', ''),
            skills=validated_data.get('skills', '') if role == 'technician' else '',
            experience=validated_data.get('experience', '') if role == 'technician' else '',
            address_line1=validated_data.get('address_line1', ''),
            address_line2=validated_data.get('address_line2', ''),
            city=validated_data.get('city', ''),
            state=validated_data.get('state', ''),
            pincode=validated_data.get('pincode', ''),
            latitude=validated_data.get('latitude'),
            longitude=validated_data.get('longitude')
        )
        user.set_password(validated_data['password'])
        user.save()
        return user

# ---------------------------------------------
# ✅ JWT Serializer — Add role and username to token
# ---------------------------------------------
class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        role = getattr(user, "role", None)
        role = (role or "customer").lower()
        token["role"] = role
        token["username"] = user.username
        return token

# ---------------------------------------------
# ✅ Basic User Serializer
# ---------------------------------------------
class CustomUserSerializer(BaseUserSerializer):
    class Meta(BaseUserSerializer.Meta):
        model = CustomUser
        fields = (
            'id', 'username', 'email',
            'first_name', 'last_name', 'contact_number', 'role',
            'skills', 'experience',
            'address_line1', 'address_line2', 'city', 'state', 'pincode',
            'latitude', 'longitude'
        )

# ---------------------------------------------
# ✅ Service Request Serializer (Enhanced with full address, role flow)
# ---------------------------------------------
class ServiceRequestSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.username', read_only=True)
    technician_name = serializers.CharField(source='technician.username', read_only=True)
    technician_contact_number = serializers.SerializerMethodField()
    customer_contact_number = serializers.CharField(source='customer.contact_number', read_only=True)
    customer_address = serializers.SerializerMethodField()

    # Direct address info (read-only)
    address_line1 = serializers.CharField(source='customer.address_line1', read_only=True)
    address_line2 = serializers.CharField(source='customer.address_line2', read_only=True)
    city = serializers.CharField(source='customer.city', read_only=True)
    state = serializers.CharField(source='customer.state', read_only=True)
    pincode = serializers.CharField(source='customer.pincode', read_only=True)
    latitude = serializers.FloatField(source='customer.latitude', read_only=True)
    longitude = serializers.FloatField(source='customer.longitude', read_only=True)

    class Meta:
        model = ServiceRequest
        fields = [
            'id', 'title', 'description', 'service_category',
            'customer', 'customer_name', 'customer_contact_number', 'customer_address',
            'technician', 'technician_name', 'technician_contact_number',
            'address_line1', 'address_line2', 'city', 'state', 'pincode', 'latitude', 'longitude',
            'available_slots', 'chosen_slot', 'status', 'created_at',
            'assigned_by_admin', 'decline_reason'
        ]
        read_only_fields = [
            'customer', 'technician', 'chosen_slot', 'status', 'created_at'
        ]

    def get_customer_address(self, obj):
        parts = [
            obj.customer.address_line1,
            obj.customer.address_line2,
            obj.customer.city,
            obj.customer.state,
            obj.customer.pincode
        ]
        return ", ".join([p for p in parts if p])

    def get_technician_contact_number(self, obj):
        return obj.technician.contact_number if obj.technician else None

# ---------------------------------------------
# ✅ Technician Availability Slot Serializer
# ---------------------------------------------
class AvailabilitySlotSerializer(serializers.ModelSerializer):
    technician = serializers.ReadOnlyField(source='technician.username')

    class Meta:
        model = AvailabilitySlot
        fields = '__all__'
