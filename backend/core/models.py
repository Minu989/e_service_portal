# core/models.py
from django.db import models
from django.contrib.auth.models import AbstractUser

ROLE_CHOICES = [
    ('customer', 'Customer'),
    ('technician', 'Technician'),
    ('admin', 'Admin'),
]

STATUS_CHOICES = [
    ('PENDING', 'Pending'),
    ('ACCEPTED', 'Accepted'),
    ('DECLINED', 'Declined'),
]

SERVICE_CATEGORIES = [
    ('Electrical', 'Electrical'),
    ('Plumbing', 'Plumbing'),
    ('AC Repair', 'AC Repair'),
    ('Carpentry', 'Carpentry'),
    ('Appliance Repair', 'Appliance Repair'),
]

class CustomUser(AbstractUser):
    contact_number = models.CharField(max_length=20, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    skills = models.TextField(blank=True, null=True)
    experience = models.TextField(blank=True, null=True)
    address_line1 = models.CharField(max_length=255, blank=True)
    address_line2 = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=80, blank=True)
    state = models.CharField(max_length=80, blank=True)
    pincode = models.CharField(max_length=20, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.role})"

class ServiceRequest(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    service_category = models.CharField(max_length=50, choices=SERVICE_CATEGORIES, default='Electrical')
    customer = models.ForeignKey(CustomUser, related_name='service_requests', on_delete=models.CASCADE)
    technician = models.ForeignKey(CustomUser, related_name='assigned_requests', on_delete=models.SET_NULL, blank=True, null=True)
    available_slots = models.JSONField(default=list)
    chosen_slot = models.CharField(max_length=100, blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)
    declined_by = models.ManyToManyField(CustomUser, blank=True, related_name='declined_requests', limit_choices_to={'role': 'technician'})

    # NEW FIELDS
    assigned_by_admin = models.BooleanField(default=False)
    decline_reason = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.title} ({self.status})"

class AvailabilitySlot(models.Model):
    technician = models.ForeignKey(CustomUser, related_name='availability_slots', on_delete=models.CASCADE)
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        unique_together = ('technician', 'date', 'start_time')

    def __str__(self):
        return f"{self.technician.username} | {self.date} | {self.start_time}-{self.end_time}"
