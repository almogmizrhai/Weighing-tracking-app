import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Onboarding from "./Onboarding";

import WeeklyCheckin from "./WeeklyCheckin";

import Profile from "./Profile";

import AdminDashboard from "./AdminDashboard";

import UserManagement from "./UserManagement";

import ProgramManagement from "./ProgramManagement";

import ExerciseLibrary from "./ExerciseLibrary";

import Messages from "./Messages";

import StaffDashboard from "./StaffDashboard";

import MyUsers from "./MyUsers";

import Programs from "./Programs";

import Home from "./Home";

import TrainingProgram from "./TrainingProgram";

import ProgressTracker from "./ProgressTracker";

import PhotoUpload from "./PhotoUpload";

import MyTasks from "./MyTasks";

import FAQ from "./FAQ";

import Contact from "./Contact";

import WorkoutCalendar from "./WorkoutCalendar";

import ProgressAndMeasurements from "./ProgressAndMeasurements";

import TestPage from "./TestPage";

import FinalTestPage from "./FinalTestPage";

import UserProfile from "./UserProfile";

import TestUserPage from "./TestUserPage";

import NutritionPlan from "./NutritionPlan";

import Goals from "./Goals";

import NutritionManagement from "./NutritionManagement";

import CreateNutritionPlan from "./CreateNutritionPlan";

import CreateTrainingProgram from "./CreateTrainingProgram";

import Settings from "./Settings";

import Chat from "./Chat";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Onboarding: Onboarding,
    
    WeeklyCheckin: WeeklyCheckin,
    
    Profile: Profile,
    
    AdminDashboard: AdminDashboard,
    
    UserManagement: UserManagement,
    
    ProgramManagement: ProgramManagement,
    
    ExerciseLibrary: ExerciseLibrary,
    
    Messages: Messages,
    
    StaffDashboard: StaffDashboard,
    
    MyUsers: MyUsers,
    
    Programs: Programs,
    
    Home: Home,
    
    TrainingProgram: TrainingProgram,
    
    ProgressTracker: ProgressTracker,
    
    PhotoUpload: PhotoUpload,
    
    MyTasks: MyTasks,
    
    FAQ: FAQ,
    
    Contact: Contact,
    
    WorkoutCalendar: WorkoutCalendar,
    
    ProgressAndMeasurements: ProgressAndMeasurements,
    
    TestPage: TestPage,
    
    FinalTestPage: FinalTestPage,
    
    UserProfile: UserProfile,
    
    TestUserPage: TestUserPage,
    
    NutritionPlan: NutritionPlan,
    
    Goals: Goals,
    
    NutritionManagement: NutritionManagement,
    
    CreateNutritionPlan: CreateNutritionPlan,
    
    CreateTrainingProgram: CreateTrainingProgram,
    
    Settings: Settings,
    
    Chat: Chat,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Onboarding" element={<Onboarding />} />
                
                <Route path="/WeeklyCheckin" element={<WeeklyCheckin />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/UserManagement" element={<UserManagement />} />
                
                <Route path="/ProgramManagement" element={<ProgramManagement />} />
                
                <Route path="/ExerciseLibrary" element={<ExerciseLibrary />} />
                
                <Route path="/Messages" element={<Messages />} />
                
                <Route path="/StaffDashboard" element={<StaffDashboard />} />
                
                <Route path="/MyUsers" element={<MyUsers />} />
                
                <Route path="/Programs" element={<Programs />} />
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/TrainingProgram" element={<TrainingProgram />} />
                
                <Route path="/ProgressTracker" element={<ProgressTracker />} />
                
                <Route path="/PhotoUpload" element={<PhotoUpload />} />
                
                <Route path="/MyTasks" element={<MyTasks />} />
                
                <Route path="/FAQ" element={<FAQ />} />
                
                <Route path="/Contact" element={<Contact />} />
                
                <Route path="/WorkoutCalendar" element={<WorkoutCalendar />} />
                
                <Route path="/ProgressAndMeasurements" element={<ProgressAndMeasurements />} />
                
                <Route path="/TestPage" element={<TestPage />} />
                
                <Route path="/FinalTestPage" element={<FinalTestPage />} />
                
                <Route path="/UserProfile" element={<UserProfile />} />
                
                <Route path="/TestUserPage" element={<TestUserPage />} />
                
                <Route path="/NutritionPlan" element={<NutritionPlan />} />
                
                <Route path="/Goals" element={<Goals />} />
                
                <Route path="/NutritionManagement" element={<NutritionManagement />} />
                
                <Route path="/CreateNutritionPlan" element={<CreateNutritionPlan />} />
                
                <Route path="/CreateTrainingProgram" element={<CreateTrainingProgram />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/Chat" element={<Chat />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}