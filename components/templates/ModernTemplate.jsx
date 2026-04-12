export default function ModernTemplate({ data }) {
  return (
    <div className="p-6 bg-white text-black rounded-xl shadow-md">
      <h1 className="text-2xl font-bold">{data.name}</h1>
      <p className="text-sm text-gray-600">{data.email}</p>

      <h2 className="mt-4 font-semibold">Skills</h2>
      <div className="flex flex-wrap gap-2">
        {data.skills?.map((skill, i) => (
          <span key={i} className="bg-blue-100 px-2 py-1 rounded">
            {skill}
          </span>
        ))}
      </div>

      <h2 className="mt-4 font-semibold">Experience</h2>
      {data.experience?.map((exp, i) => (
        <div key={i} className="mt-2">
          <p className="font-medium">
            {exp.title} — {exp.company}
          </p>
          <p className="text-sm text-gray-700">{exp.description}</p>
        </div>
      ))}

      <h2 className="mt-4 font-semibold">Projects</h2>
      {data.projects?.map((proj, i) => (
        <div key={i} className="mt-2">
          <p className="font-medium">{proj.name}</p>
          <p className="text-sm text-gray-700">{proj.description}</p>
        </div>
      ))}
    </div>
  );
}