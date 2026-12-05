const { execFile } = require("child_process");
const net = require("net");

// Strict RFC-1123 hostname (letters, digits, hyphens inside labels, dot-separated, max 253 chars)
const HOSTNAME_REGEX =
  /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

function isValidHost(host) {
  if (typeof host !== "string") return false;
  if (host.length === 0 || host.length > 253) return false;
  // Block leading hyphen to prevent argument/flag injection (e.g., -t, -l)
  if (host.startsWith("-")) return false;
  // If numeric/dotted only, require strict IPv4 format
  if (/^[0-9.]+$/.test(host)) return net.isIPv4(host);
  return net.isIP(host) !== 0 || HOSTNAME_REGEX.test(host);
}

// POST /tools/ping  { host }
exports.ping = (req, res) => {
  const rawHost = req.body && req.body.host;
  if (typeof rawHost !== "string") {
    return res.status(400).json({ message: "host required" });
  }

  const host = rawHost.trim();
  if (!host) {
    return res.status(400).json({ message: "host required" });
  }

  if (!isValidHost(host)) {
    return res.status(400).json({
      message: "Invalid host. Must be a valid IP address or hostname.",
    });
  }

  const countFlag = process.platform === "win32" ? "-n" : "-c";
  const args = [countFlag, "2", host];

  execFile(
    "ping",
    args,
    { timeout: 8000, maxBuffer: 64 * 1024, shell: false, windowsHide: true },
    (error, stdout) => {
      if (error) {
        return res.status(200).json({
          host,
          output: stdout || "",
          error: "Ping failed or host unreachable",
        });
      }

      return res.json({
        host,
        output: stdout || "",
        error: null,
      });
    }
  );
};

exports.isValidHost = isValidHost;
