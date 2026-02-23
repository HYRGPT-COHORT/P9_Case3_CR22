import './App.css';
import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './Pages/Login';
import SignUp from './Pages/SignUp';
import CreateIssue from './Pages/CreateIssue';
import CreateProject from './Pages/CreateProject';
import EditIssue from './Pages/EditIssue';
import IssueDetails from './Pages/IssueDetails';
import ProjectOwnerDashboard from './Pages/ProjectOwnerDashboard';
import AssigneeDashboard from './Pages/AssigneeDashboard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/signup" replace />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/login" element={<Login />} />
      <Route path="/create-project" element={<CreateProject />} />
      <Route path="/create-issue" element={<CreateIssue />} />
      <Route path="/issue-details/:issueId" element={<IssueDetails />} />
      <Route path="/edit-issue/:issueId" element={<EditIssue />} />
      <Route path="/project-dashboard" element={<ProjectOwnerDashboard />} />
      <Route path="/assignee-dashboard" element={<AssigneeDashboard />} />
    </Routes>
  );
}

export default App;
