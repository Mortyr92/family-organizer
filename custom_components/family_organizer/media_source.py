"""Hand a photo that is being read to the AI task; nothing can be browsed here."""
from __future__ import annotations

from homeassistant.components.media_player import MediaClass
from homeassistant.components.media_source import (
    BrowseMediaSource, MediaSource, MediaSourceItem, PlayMedia, Unresolvable,
)

from .const import DOMAIN
from .photo_scan import SCANS


async def async_get_media_source(hass) -> MediaSource:
    return PhotoSource(hass)


class PhotoSource(MediaSource):
    name = "Family Organizer"

    def __init__(self, hass) -> None:
        super().__init__(DOMAIN)
        self.hass = hass

    async def async_resolve_media(self, item: MediaSourceItem) -> PlayMedia:
        if (path := self.hass.data.get(SCANS, {}).get(item.identifier)) is None:
            raise Unresolvable("This photo is no longer available")
        return PlayMedia(url="", mime_type="image/jpeg", path=path)

    async def async_browse_media(self, item: MediaSourceItem) -> BrowseMediaSource:
        return BrowseMediaSource(
            domain=DOMAIN, identifier=None, media_class=MediaClass.DIRECTORY, media_content_type="",
            title=self.name, can_play=False, can_expand=False, children=[],
        )
