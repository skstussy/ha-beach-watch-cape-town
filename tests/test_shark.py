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
    removed = step(["Sea foam", "SHARK sighting"])
    assert [k for _, k, _ in removed] == ["unlisted"]
    assert removed[0][2]["removed_notices"] == ["Old"]
    assert not step(["SHARK sighting", "Sea foam"])
    assert [k for _, k, _ in step([])] == ["unlisted"]
    assert not step([])
