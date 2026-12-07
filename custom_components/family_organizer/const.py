DOMAIN = "family_organizer"
PANEL_URL = "/family-organizer"
PANEL_TITLE = "Family Organizer"
PANEL_ICON = "mdi:home-heart"
STORE_VERSION = 5
STORES = ("people", "calendar", "groceries", "chores", "recipes", "contacts", "settings")
DEFAULT_SETTINGS = {
    "theme": "auto",
    "permissions": {},
    "roles": {},
    "sync_interval": 30,
    "overview_position": "left",
    "overview_collapsed": False,
    "week_start": "monday",
    "time_format": "24",
    "default_calendar_view": "list",
    "calendar_list_mode": "planned",
    "default_grocery_list_id": "default",
    "meal_slots": ["breakfast", "lunch", "dinner"],
    "competition_default": "week",
    "language": "en",
    "recipe_unit_system": "metric",
    "stores": [],
    "reminders_enabled": True,
    "default_reminder_minutes": 15,
    "notify_service": "",
    "notification_mode": "persistent",
    "notify_assigned_people": True,
    "chore_overdue_notify_enabled": False,
    "chore_overdue_extra_service": "",
    "daily_agenda_time": "",
    "floating_navigation": False,
    "chores_paused": False,
    "chore_completion_sound_enabled": True,
    "chore_completion_sound_data": "",
    "chore_dayparts": {
        "morning": {"start": "07:00", "end": "11:59"},
        "afternoon": {"start": "12:00", "end": "17:59"},
        "evening": {"start": "18:00", "end": "23:59"},
    },
}
PERMISSION_LEVELS = {"view": 1, "edit": 2, "admin": 3}
EVENT_UPDATED = f"{DOMAIN}_updated"
EVENT_REMINDER = f"{DOMAIN}_reminder"
SETTING_KEYS = (
    "theme", "sync_interval", "overview_position", "overview_collapsed",
    "week_start", "time_format", "default_calendar_view", "calendar_list_mode",
    "default_grocery_list_id", "meal_slots", "competition_default",
    "language", "recipe_unit_system", "stores", "reminders_enabled", "default_reminder_minutes",
    "notify_service", "daily_agenda_time", "floating_navigation",
    "notification_mode", "notify_assigned_people",
    "chore_overdue_notify_enabled", "chore_overdue_extra_service",
    "chores_paused", "chore_completion_sound_enabled", "chore_completion_sound_data", "chore_dayparts",
)
