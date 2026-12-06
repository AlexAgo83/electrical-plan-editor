import { afterEach, describe, expect, it, vi } from "vitest";
import { FILE_SYSTEM_TIMEOUT_MS, FileSystemTimeoutError, withFileSystemTimeout } from "../app/lib/fileSystemTimeout";
import { ensureFolderPermission, type FolderDirectoryHandle } from "../app/lib/lineage/lineageLibrary";
import { resolveWritePermission, type WorkspaceFileHandle } from "../app/lib/workspaceFileAccess";

type Permission = "granted" | "denied" | "prompt";

function handles() {
  const permissions = {
    queryPermission: vi.fn<() => Promise<Permission>>().mockResolvedValue("prompt"),
    requestPermission: vi.fn<() => Promise<Permission>>().mockResolvedValue("granted")
  };
  const folder: FolderDirectoryHandle = {
    name: "folder", ...permissions,
    getDirectoryHandle: vi.fn(), getFileHandle: vi.fn()
  };
  const file: WorkspaceFileHandle = {
    name: "workspace.epe.json", ...permissions,
    getFile: vi.fn(), createWritable: vi.fn()
  };
  return { folder, file, ...permissions };
}

afterEach(() => vi.useRealTimers());

describe("bounded File System Access permissions", () => {
  it.each(["folder", "file"] as const)("stops waiting for an unresponsive %s query without requesting permission", async (kind) => {
    vi.useFakeTimers();
    const handle = handles();
    handle.queryPermission.mockImplementation(() => new Promise(() => {}));
    const pending = kind === "folder" ? ensureFolderPermission(handle.folder, true, 25) : resolveWritePermission(handle.file, 25);
    await vi.advanceTimersByTimeAsync(25);
    expect(await pending).toBe("unresponsive");
    expect(handle.requestPermission).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(["folder", "file"] as const)("stops waiting for an unresponsive %s request", async (kind) => {
    vi.useFakeTimers();
    const handle = handles();
    handle.requestPermission.mockImplementation(() => new Promise(() => {}));
    const pending = kind === "folder" ? ensureFolderPermission(handle.folder, true, 25) : resolveWritePermission(handle.file, 25);
    await vi.advanceTimersByTimeAsync(25);
    expect(await pending).toBe("unresponsive");
    expect(handle.requestPermission).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps granted and denied results and never requests permission during a passive folder check", async () => {
    vi.useFakeTimers();
    const handle = handles();
    handle.queryPermission.mockResolvedValue("granted");
    expect(await ensureFolderPermission(handle.folder, true)).toBe("granted");
    expect(await resolveWritePermission(handle.file)).toBe("granted");
    handle.queryPermission.mockResolvedValue("prompt");
    expect(await ensureFolderPermission(handle.folder, false)).toBe("prompt");
    expect(handle.requestPermission).not.toHaveBeenCalled();
    handle.requestPermission.mockResolvedValue("denied");
    expect(await ensureFolderPermission(handle.folder, true)).toBe("denied");
    expect(await resolveWritePermission(handle.file)).toBe("denied");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("uses the eight-second default and ignores a late permission result", async () => {
    vi.useFakeTimers();
    const handle = handles();
    let complete!: (permission: Permission) => void;
    handle.queryPermission.mockImplementation(() => new Promise((resolve) => { complete = resolve; }));
    const pending = ensureFolderPermission(handle.folder, true);
    let settled = false;
    void pending.then(() => { settled = true; });
    await vi.advanceTimersByTimeAsync(FILE_SYSTEM_TIMEOUT_MS - 1);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toBe("unresponsive");
    complete("prompt");
    await vi.advanceTimersByTimeAsync(0);
    expect(handle.requestPermission).not.toHaveBeenCalled();
  });

  it("clears timers on success and failure and handles rejection after timeout", async () => {
    vi.useFakeTimers();
    expect(await withFileSystemTimeout(Promise.resolve("ok"))).toBe("ok");
    const error = new DOMException("denied", "NotAllowedError");
    await expect(withFileSystemTimeout(Promise.reject(error))).rejects.toBe(error);
    expect(vi.getTimerCount()).toBe(0);
    let reject!: (error: Error) => void;
    const pending = withFileSystemTimeout(new Promise((_, fail) => { reject = fail; }), 25);
    const assertion = expect(pending).rejects.toBeInstanceOf(FileSystemTimeoutError);
    await vi.advanceTimersByTimeAsync(25);
    await assertion;
    reject(new Error("late rejection"));
    await vi.advanceTimersByTimeAsync(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});
