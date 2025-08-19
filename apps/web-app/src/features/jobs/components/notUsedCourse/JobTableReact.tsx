import { useState } from "react";
import { mockJobs } from "../../../../constants/jobsData";
import { jobSchema, type JobType } from "../../../../types/job";
import {
  capitalizeFirstLetter,
  isDate,
  isNumber,
} from "../../../../utils/stringHelper";
import { FaSort, FaSortDown, FaSortUp } from "react-icons/fa6";

const jobHeaderValue = Object.keys(jobSchema.shape) as (keyof JobType)[];
type JobHeader = keyof JobType;

const JobTableReact = () => {
  const [jobs, setJobs] = useState<JobType[]>(mockJobs);
  const [sortConfig, setSortConfig] = useState<{
    key: JobHeader;
    direction: "asc" | "desc";
  } | null>(null);

  function sortByField(field: JobHeader) {
    let direction: "asc" | "desc" = "asc";

    if (sortConfig?.key === field && sortConfig.direction === "asc") {
      direction = "desc";
    }

    const sortedJob = [...jobs].sort((a, b) => {
      const aRaw = String(a[field]);
      const bRaw = String(b[field]);

      // Sort as number if numeric
      if (isNumber(aRaw) && isNumber(bRaw)) {
        const aNum = Number(aRaw);
        const bNum = Number(bRaw);
        return direction === "asc" ? aNum - bNum : bNum - aNum;
      }

      // Sort as date if both are valid dates
      if (isDate(aRaw) && isDate(bRaw)) {
        const aDate = new Date(aRaw).getTime();
        const bDate = new Date(bRaw).getTime();
        return direction === "asc" ? aDate - bDate : bDate - aDate;
      }

      // Default: string sort
      const aVal = aRaw.toLowerCase();
      const bVal = bRaw.toLowerCase();
      return direction === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    });

    setJobs(sortedJob);
    setSortConfig({ key: field, direction });
  }

  const headers = jobHeaderValue.map((h) => (
    <th
      key={h}
      onClick={() => sortByField(h)}
      className="cursor-pointer select-none"
    >
      <span className="flex flex-row gap-2 items-center">
        {capitalizeFirstLetter(h)}
        {sortConfig?.key === h ? (
          sortConfig.direction === "asc" ? (
            <FaSortUp />
          ) : (
            <FaSortDown />
          )
        ) : (
          <FaSort />
        )}
      </span>
    </th>
  ));

  const rows = jobs.map((job, idx) => (
    <tr key={idx}>
      {jobHeaderValue.map((field) => (
        <td key={field}>{String(job[field])}</td>
      ))}
    </tr>
  ));

  return (
    <div className="overflow-x-auto">
      <table className="table table-zebra">
        <thead className="text-center">
          <tr>{headers}</tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
};

export default JobTableReact;
