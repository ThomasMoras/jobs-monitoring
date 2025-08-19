import { NavLink } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className=" shadow-lg sticky top-0 z-50">
      <div className="flex justify-center h-16">
        <div className=" md:flex items-center space-x-8">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
