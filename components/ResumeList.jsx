"use client";
import { useEffect, useState } from "react";

export default function ResumeList({ onSelect }) {
  const [resumes, setResumes] = useState([]);

  useEffect(() => {
    const fetchResumes = async () => {
      const res = await fetch("/api/resume");
      const data = await res.json();

      if (data.success) {
        setResumes(data.data);
      }
    };

    fetchResumes();
  }, []);

  return (
    <div className="p-4 border mt-4">
      <h2 className="font-bold">Saved Resumes</h2>

      {resumes.map((r) => (
        <div
          key={r._id}
          className="border p-2 mt-2 cursor-pointer"
          onClick={() => onSelect(r)}
        >
          {r.title}
        </div>
      ))}
    </div>
  );
}