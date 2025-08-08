from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, ServiceRequest, AvailabilitySlot

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    model = CustomUser
    list_display = ('id', 'username', 'email', 'role', 'contact_number', 'city', 'state')
    list_filter = ('role', 'is_active', 'is_staff')
    search_fields = ('username', 'email', 'city', 'state')

    fieldsets = UserAdmin.fieldsets + (
        ('Contact & Role', {
            'fields': ('contact_number', 'role')
        }),
        ('Address', {
            'fields': ('address_line1', 'address_line2', 'city', 'state', 'pincode', 'latitude', 'longitude')
        }),
        ('Technician details', {
            'fields': ('skills', 'experience')
        }),
    )


@admin.register(ServiceRequest)
class ServiceRequestAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'customer', 'technician', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('title', 'customer__username', 'technician__username')


@admin.register(AvailabilitySlot)
class AvailabilitySlotAdmin(admin.ModelAdmin):
    list_display = ('id', 'technician', 'date', 'start_time', 'end_time')
    list_filter = ('date',)
    search_fields = ('technician__username',)
