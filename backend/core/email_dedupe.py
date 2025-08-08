from django.contrib.auth import get_user_model
from django.db import transaction

User = get_user_model()

def fix_duplicate_emails():
    print("🔍 Checking for duplicate emails...")

    users = User.objects.values('id', 'username', 'email')
    seen = {}
    updated = 0

    with transaction.atomic():
        for user in users:
            email = user['email'] or ''
            if email in seen:
                unique_email = f"{user['username']}_{user['id']}@placeholder.com"
                User.objects.filter(id=user['id']).update(email=unique_email)
                print(f"✅ Fixed duplicate for: {user['username']} → {unique_email}")
                updated += 1
            else:
                seen[email] = user['id']

    print(f"✅ Done. {updated} duplicates fixed.")
