"""Cài bản UPX chính thức vào .tools trên Linux x86_64 sau khi đối chiếu mã băm đã chốt."""

from pathlib import Path
import hashlib, platform, tarfile, urllib.request, io

VERSION = "5.3.1"
SHA256 = "a559745c9de96101f77cab4a71c396556181b748fcade73e51cc5a6268dcecad"


def main():
    if platform.system() != "Linux" or platform.machine() not in ("x86_64", "AMD64"):
        raise SystemExit("UPX installer requires Linux x86_64.")
    root = Path(__file__).resolve().parents[1]
    dest = root / ".tools/upx"
    dest.parent.mkdir(exist_ok=True)
    data = urllib.request.urlopen(
        f"https://github.com/upx/upx/releases/download/v{VERSION}/upx-{VERSION}-amd64_linux.tar.xz",
        timeout=60,
    ).read()
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise SystemExit("UPX checksum mismatch")
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:xz") as archive:
        member = archive.getmember(f"upx-{VERSION}-amd64_linux/upx")
        if not member.isfile():
            raise SystemExit("Invalid UPX archive")
        dest.write_bytes(archive.extractfile(member).read())
        dest.chmod(0o755)
    print(dest)


if __name__ == "__main__":
    main()
