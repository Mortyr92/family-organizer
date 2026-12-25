"""Checking the answer of an AI model."""
import pytest

from custom_components.family_organizer.photo_scan import ScanError, read_answer


def test_answer_with_text_and_code_block_around_it():
    answer = 'Sure {here}:\n```json\n{"events": [{"title": "Studiedag", "date": "2027-01-15", "start": null, "location": "null"}, {"title": "Ouderavond", "date": "2027-01-12", "start": "9.30", "end": "20:15:00", "notes": "Neem mee"}]}\n```\nDone'
    first, second = read_answer(answer)
    assert (first["title"], first["start"], first["end"], first["notes"]) == ("Ouderavond", "09:30", "20:15", "Neem mee")
    assert second == {"title": "Studiedag", "date": "2027-01-15", "end_date": "2027-01-15", "start": None, "end": None, "location": "", "notes": ""}


def test_unusable_values_are_left_out():
    events = [
        {"title": "Geen datum", "date": "volgende week"}, {"title": "", "date": "2027-01-01"}, "tekst", None,
        {"title": "Kamp", "date": "2027-06-01", "end_date": "2027-06-03", "start": "25:00", "end": "12:00"},
        {"title": "Fout einde", "date": "2027-06-05", "end_date": "2027-06-01", "start": "12:00", "end": "11:00"},
    ]
    camp, wrong = read_answer({"events": [*events, events[-1]]})
    assert (camp["end_date"], camp["start"], camp["end"]) == ("2027-06-03", None, None)
    assert (wrong["end_date"], wrong["end"]) == ("2027-06-05", None)


def test_other_shapes_and_no_answer():
    assert read_answer('[{"title": "A", "date": "2027-01-01"}]')[0]["title"] == "A"
    assert read_answer('{"title": "A", "date": "2027-01-01"}')[0]["title"] == "A"
    assert read_answer('{"events": []}') == read_answer({"events": None}) == []
    with pytest.raises(ScanError):
        read_answer("Ik kan de foto niet lezen.")
