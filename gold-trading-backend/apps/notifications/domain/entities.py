from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional


@dataclass
class NotificationEntity:
    user_id: str
    notification_type: str
    title: str
    message: str
    data: Optional[dict] = None
    id: Optional[str] = None
    is_read: bool = False
    read_at: Optional[datetime] = None
    created_at: Optional[datetime] = None

    def mark_as_read(self) -> None:
        self.is_read = True
        self.read_at = datetime.now()

    def is_unread(self) -> bool:
        return not self.is_read
