const { exec } = require("child_process");

/*
 * LAB WARNING: user input is concatenated into a shell command ON PURPOSE
 * (command injection target). Never do this in real code.
 */

// POST /tools/ping  { host }
exports.ping = (req, res) => {
  const host = String((req.body && req.body.host) || "");
  if (!host) return res.status(400).json({ message: "host required" });

  const countFlag = process.platform === "win32" ? "-n" : "-c";
  const cmd = "ping " + countFlag + " 2 " + host; // [VULNERABLE]

  exec(cmd, { timeout: 8000 }, (error, stdout, stderr) => {
    res.json({
      command: cmd,
      output: stdout,
      error: stderr || (error ? error.message : null),
    });
  });
};
