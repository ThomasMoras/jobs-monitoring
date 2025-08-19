import { useState } from "react";
import JobTable from "./JobTable";
import AddJob from "./AddJob";

const JobAdvanceTable = () => {
  const [isRowMode, setIsRowMode] = useState(true);
  return (
    <div>
      <AddJob isRowMode={isRowMode} />
      <JobTable />
    </div>
  );
};

export default JobAdvanceTable;
