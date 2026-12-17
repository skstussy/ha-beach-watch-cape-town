from custom_components.ha_beach_watch_cape_town.model import changes


def test_shark_changes():
    base = {}

    def step(t):
        return changes(base, {"a": {"notices": t}})

    assert not step(["Old"])
    assert not step(None)
    events = step(["Old", "SHARK sighting", "Sea foam"])
    assert [k for _, k, _ in events] == ["notice", "shark"]
    assert events[1][2]["new_notices"] == ["SHARK sighting"]
    assert not step(["Sea foam", "SHARK sighting"])
    assert not step([])
