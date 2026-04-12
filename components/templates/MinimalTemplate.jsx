export default function MinimalTemplate({ data }) {
  return (
    <div className="p-6 bg-white text-black">
      <h1 className="text-xl font-bold">{data.name}</h1>

      <h2 className="mt-4 font-semibold">Skills</h2>
      <p>{data.skills?.join(", ")}</p>

      <h2 className="mt-4 font-semibold">Experience</h2>
      {data.experience?.map((exp, i) => (
        <div key={i}>
          <p>
            {exp.title} at {exp.company}
          </p>
          <p className="text-sm">{exp.description}</p>
        </div>
      ))}
    </div>
  );
}