import archiver from "archiver";
import fs from "fs";

app.get("/download/:jobId", (req, res) => {
  const { jobId } = req.params;

  const folderPath = `./generated/${jobId}`;

  if (!fs.existsSync(folderPath)) {
    return res.status(404).send("Project not found");
  }

  res.attachment(`project-${jobId}.zip`);

  const archive = archiver("zip");
  archive.pipe(res);

  archive.directory(folderPath, false);
  archive.finalize();
});