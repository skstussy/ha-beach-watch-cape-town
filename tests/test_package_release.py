"""Guard both Marketplace size limits, even when ZIP compression is effective."""

import pytest

from tools.package_release import LIMIT, check_sizes


@pytest.mark.parametrize("size", [LIMIT, LIMIT + 1])
def test_package_ceiling(size):
    assert LIMIT == 100 * 1024 * 1024
    check_sizes(LIMIT - 1, LIMIT - 1)
    with pytest.raises(ValueError, match="download"):
        check_sizes(size, 1)
    with pytest.raises(ValueError, match="extracted"):
        check_sizes(1, size)


def test_reject_oversized_150_payload():
    with pytest.raises(ValueError, match="extracted"):
        check_sizes(102_514_805, 107_386_435)
