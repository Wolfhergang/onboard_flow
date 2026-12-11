// AUTO-GENERATED from Microservices/OneTeam360.Payment/tenant-schema/seed/*.sql — do not edit by hand.
import type { PermissionModule, Permission, SeedRole, SeedLevel, SeedInteractionFactor, SeedNoteType, QuestionType, Relation, Grade } from './types';

export const PERMISSION_MODULES: PermissionModule[] = [
  {
    "id": 1,
    "name": "Directory",
    "code": "Employee_List",
    "sequence": 1
  },
  {
    "id": 2,
    "name": "Profile",
    "code": "Employee_Profile",
    "sequence": 2
  },
  {
    "id": 3,
    "name": "Skill Assessment",
    "code": "Training_&_Development",
    "sequence": 3
  },
  {
    "id": 4,
    "name": "Tasks",
    "code": "Tasks",
    "sequence": 4
  },
  {
    "id": 5,
    "name": "Competitions",
    "code": "Competitions",
    "sequence": 5
  },
  {
    "id": 6,
    "name": "Role Management",
    "code": "Role_Management",
    "sequence": 6
  },
  {
    "id": 7,
    "name": "Master Management",
    "code": "Master_Management",
    "sequence": 7
  },
  {
    "id": 8,
    "name": "Daily Report Configuration",
    "code": "Daily_Report_Configuration",
    "sequence": 8
  },
  {
    "id": 9,
    "name": "Daily Report",
    "code": "Daily_Report",
    "sequence": 9
  },
  {
    "id": 10,
    "name": "Skill Assessment Report",
    "code": "Training_Report",
    "sequence": 10
  },
  {
    "id": 11,
    "name": "Point History",
    "code": "Point_History",
    "sequence": 11
  },
  {
    "id": 12,
    "name": "Company Account",
    "code": "Company_Account",
    "sequence": 12
  },
  {
    "id": 13,
    "name": "Configurations",
    "code": "Configurations",
    "sequence": 13
  },
  {
    "id": 14,
    "name": "Announcements",
    "code": "Announcements",
    "sequence": 14
  },
  {
    "id": 15,
    "name": "Certificate Report",
    "code": "Certificate_Report",
    "sequence": 10
  },
  {
    "id": 17,
    "name": "360 Feedback Report",
    "code": "360_Feedback_Report",
    "sequence": 15
  },
  {
    "id": 18,
    "name": "Report Cards",
    "code": "Report_Cards",
    "sequence": 10
  },
  {
    "id": 19,
    "name": "Incident Reports",
    "code": "Incident_Reports",
    "sequence": 16
  }
];

export const PERMISSIONS: Permission[] = [
  {
    "id": 1,
    "moduleId": 1,
    "parentId": 0,
    "name": "View Team Members",
    "code": "View_Employees",
    "description": "Allows user to view all the team members added within the system for the locations to which logged in user is associated with.",
    "sequence": 1
  },
  {
    "id": 2,
    "moduleId": 1,
    "parentId": 1,
    "name": "View All Team Members - All locations",
    "code": "View_All_employees -_All_locations",
    "description": "Allows user to view all the team members added within the system.",
    "sequence": 2
  },
  {
    "id": 3,
    "moduleId": 1,
    "parentId": 1,
    "name": "Add",
    "code": "Add_Employee",
    "description": "Allows user to add new team member if s/he has view all team members permission.",
    "sequence": 3
  },
  {
    "id": 4,
    "moduleId": 1,
    "parentId": 1,
    "name": "Bulk Import",
    "code": "Bulk_Import_Employees",
    "description": "Allows user to add team members using bulk import feature if s/he has view all team members permission.",
    "sequence": 4
  },
  {
    "id": 5,
    "moduleId": 1,
    "parentId": 1,
    "name": "Inactivate",
    "code": "Inactivate_Employee",
    "description": "Allows user to inactive a team member if he has view all team members permission.",
    "sequence": 5
  },
  {
    "id": 6,
    "moduleId": 1,
    "parentId": 0,
    "name": "Edit Information",
    "code": "Edit_Employee",
    "description": "Allows user to edit the team member details if he has view all team members permission.",
    "sequence": 6
  },
  {
    "id": 7,
    "moduleId": 2,
    "parentId": 6,
    "name": "Edit Date of Hire",
    "code": "Edit_Date_of_Hire",
    "description": "Allows user to edit date of hire if s/he has edit team member permission",
    "sequence": 1
  },
  {
    "id": 8,
    "moduleId": 1,
    "parentId": 6,
    "name": "Edit Email ID",
    "code": "Edit_Email_ID",
    "description": "Allows user to edit email ID if s/he has edit team member permission.",
    "sequence": 7
  },
  {
    "id": 9,
    "moduleId": 1,
    "parentId": 1,
    "name": "View Profile",
    "code": "View_Employee_Profile",
    "description": "Allows user to view team member profile if s/he has view all team members permission.",
    "sequence": 8
  },
  {
    "id": 10,
    "moduleId": 2,
    "parentId": 0,
    "name": "Add Task",
    "code": "Add_Employee_Task",
    "description": "Allow user to add new task on team member profile.",
    "sequence": 2
  },
  {
    "id": 11,
    "moduleId": 2,
    "parentId": 0,
    "name": "Edit Task",
    "code": "Edit_Employee_Task",
    "description": "Allow user to edit task on team member profile.",
    "sequence": 3
  },
  {
    "id": 12,
    "moduleId": 2,
    "parentId": 0,
    "name": "Delete Task",
    "code": "Delete_Employee_Task",
    "description": "Allow user to delete task on team member profile.",
    "sequence": 4
  },
  {
    "id": 13,
    "moduleId": 2,
    "parentId": 0,
    "name": "Complete Task",
    "code": "Complete_Employee_Task",
    "description": "Allow user to complete task on team member profile.",
    "sequence": 5
  },
  {
    "id": 14,
    "moduleId": 2,
    "parentId": 0,
    "name": "View Private Tasks",
    "code": "View_Employee_Private_Tasks",
    "description": "Allow user to view private task on team member profile.",
    "sequence": 6
  },
  {
    "id": 15,
    "moduleId": 2,
    "parentId": 0,
    "name": "Rate Interaction",
    "code": "Rate_Interaction",
    "description": "Allow user to rate interaction on team member profile.",
    "sequence": 7
  },
  {
    "id": 16,
    "moduleId": 2,
    "parentId": 0,
    "name": "View Points History",
    "code": "View_Points_History",
    "description": "Allow user to view points history of team member.",
    "sequence": 8
  },
  {
    "id": 17,
    "moduleId": 2,
    "parentId": 0,
    "name": "Adjust Point",
    "code": "Adjust_Point",
    "description": "Allow user to adjust points on team member profile.",
    "sequence": 9
  },
  {
    "id": 18,
    "moduleId": 2,
    "parentId": 0,
    "name": "View Private Notes",
    "code": "View_Private_Notes",
    "description": "Allow user to view private notes on team member profile.",
    "sequence": 10
  },
  {
    "id": 19,
    "moduleId": 2,
    "parentId": 0,
    "name": "Add Note",
    "code": "Add_Note",
    "description": "Allow user to add new note on team member profile.",
    "sequence": 11
  },
  {
    "id": 20,
    "moduleId": 2,
    "parentId": 0,
    "name": "Remove Note",
    "code": "Remove_Note",
    "description": "Allow user to remove note from team member profile.",
    "sequence": 12
  },
  {
    "id": 21,
    "moduleId": 2,
    "parentId": 0,
    "name": "Add Certificate",
    "code": "Add_Certificate",
    "description": "Allow user to add certificate on team member profile.",
    "sequence": 13
  },
  {
    "id": 22,
    "moduleId": 2,
    "parentId": 0,
    "name": "Assign Certificate",
    "code": "Assign_Certificate",
    "description": "Allow user to assign certificate on team member profile.",
    "sequence": 14
  },
  {
    "id": 23,
    "moduleId": 2,
    "parentId": 0,
    "name": "Review Certificate",
    "code": "Review_Certificate",
    "description": "Allow user to review certificate on team member profile.",
    "sequence": 15
  },
  {
    "id": 24,
    "moduleId": 2,
    "parentId": 0,
    "name": "Edit Certificate",
    "code": "Edit_Certificate",
    "description": "Allow user to edit certificate on team member profile.",
    "sequence": 16
  },
  {
    "id": 25,
    "moduleId": 2,
    "parentId": 0,
    "name": "Delete Certificate",
    "code": "Delete_Certificate",
    "description": "Allow user to delete certificate on team member profile.",
    "sequence": 17
  },
  {
    "id": 26,
    "moduleId": 2,
    "parentId": 22,
    "name": "Edit Assigned Certificate",
    "code": "Edit_Assigned_Certificate",
    "description": "Allow user to edit assigned certificate on team member profile if s/he has assign certificate permission.",
    "sequence": 18
  },
  {
    "id": 27,
    "moduleId": 2,
    "parentId": 0,
    "name": "Add Skill Assessment",
    "code": "Add_Training",
    "description": "Allow user to add assessment on team member profile.",
    "sequence": 19
  },
  {
    "id": 28,
    "moduleId": 2,
    "parentId": 0,
    "name": "Retest Assessment",
    "code": "Retest_Training",
    "description": "Allow user to retest assessment on team member profile.",
    "sequence": 20
  },
  {
    "id": 29,
    "moduleId": 2,
    "parentId": 0,
    "name": "Delete Assessment",
    "code": "Delete_Training",
    "description": "Allow user to delete assessment on team member profile.",
    "sequence": 21
  },
  {
    "id": 30,
    "moduleId": 3,
    "parentId": 0,
    "name": "View Skill Assessment History",
    "code": "View_Training&Developments_History",
    "description": "Allows user to view skill assessment history within the system.",
    "sequence": 1
  },
  {
    "id": 31,
    "moduleId": 3,
    "parentId": 30,
    "name": "Add Multi Skill Assessment",
    "code": "Conduct_Group_Activity",
    "description": "Allows user to add multi skill assessment if s/he has permission to view skill assessment history.",
    "sequence": 2
  },
  {
    "id": 32,
    "moduleId": 3,
    "parentId": 30,
    "name": "Delete Assessment",
    "code": "Delete_Group_Activity",
    "description": "Allows user to delete assessment if s/he has permission to view skill assessment history.",
    "sequence": 3
  },
  {
    "id": 33,
    "moduleId": 3,
    "parentId": 31,
    "name": "Save Assessment",
    "code": "Save_Scenario",
    "description": "Allow user to save assessment while adding multi skill assessment.",
    "sequence": 4
  },
  {
    "id": 34,
    "moduleId": 4,
    "parentId": 0,
    "name": "Access Task History",
    "code": "Access_Task_History",
    "description": "Allows user to view Tasks menu item if s/he has access task history permission.",
    "sequence": 1
  },
  {
    "id": 35,
    "moduleId": 4,
    "parentId": 0,
    "name": "View All Tasks",
    "code": "View_All_Tasks",
    "description": "Allows user to view all tasks if s/he has access task history permission.",
    "sequence": 2
  },
  {
    "id": 36,
    "moduleId": 4,
    "parentId": 34,
    "name": "Add Tasks",
    "code": "Add_Task",
    "description": "Allows user to add task if s/he has access task history permission.",
    "sequence": 3
  },
  {
    "id": 37,
    "moduleId": 4,
    "parentId": 34,
    "name": "Edit Task",
    "code": "Edit_Task",
    "description": "Allows user to edit task if s/he has access task history permission.",
    "sequence": 4
  },
  {
    "id": 38,
    "moduleId": 4,
    "parentId": 34,
    "name": "Delete Task ",
    "code": "Delete_Task",
    "description": "Allows user to delete task if s/he has access task history permission.",
    "sequence": 5
  },
  {
    "id": 39,
    "moduleId": 4,
    "parentId": 34,
    "name": "Complete Task",
    "code": "Complete_Task",
    "description": "Allows user to complete task if s/he has access task history permission.",
    "sequence": 6
  },
  {
    "id": 40,
    "moduleId": 4,
    "parentId": 34,
    "name": "View Task Image",
    "code": "View_Task_Image",
    "description": "Allows user to view task image if s/he has access task history permission.",
    "sequence": 7
  },
  {
    "id": 41,
    "moduleId": 4,
    "parentId": 34,
    "name": "View Private Tasks",
    "code": "View_Private_Tasks",
    "description": "Allows user to view private task if s/he has access task history permission.",
    "sequence": 8
  },
  {
    "id": 42,
    "moduleId": 4,
    "parentId": 34,
    "name": "Export Excel Task",
    "code": "Export_Excel_Task",
    "description": "Allows user to export task excel if s/he has access task history permission.",
    "sequence": 9
  },
  {
    "id": 43,
    "moduleId": 5,
    "parentId": 0,
    "name": "View Competition History",
    "code": "View_Competition_History",
    "description": "Allows user to view competition history.",
    "sequence": 2
  },
  {
    "id": 44,
    "moduleId": 5,
    "parentId": 43,
    "name": "Create Competition",
    "code": "Create_Competition",
    "description": "Allows user to create competition if s/he has view competition history permission.",
    "sequence": 3
  },
  {
    "id": 45,
    "moduleId": 5,
    "parentId": 43,
    "name": "Edit Competition",
    "code": "Edit_Competition",
    "description": "Allows user to edit competition if s/he has view competition history permission.",
    "sequence": 4
  },
  {
    "id": 46,
    "moduleId": 5,
    "parentId": 0,
    "name": "Delete Competition",
    "code": "Delete_Competition",
    "description": "Allows user to delete competition if s/he has view competition history permission.",
    "sequence": 5
  },
  {
    "id": 47,
    "moduleId": 6,
    "parentId": 0,
    "name": "View All Roles",
    "code": "View_All_Roles",
    "description": "Allows user to view all the roles created within the system.",
    "sequence": 1
  },
  {
    "id": 48,
    "moduleId": 6,
    "parentId": 47,
    "name": "Add Role",
    "code": "Add_Role",
    "description": "Allows user to add new role if s/he has view all roles permission.",
    "sequence": 2
  },
  {
    "id": 49,
    "moduleId": 6,
    "parentId": 47,
    "name": "Edit Role",
    "code": "Edit_Role",
    "description": "Allows user to edit the role if s/he has view all roles permission.",
    "sequence": 3
  },
  {
    "id": 50,
    "moduleId": 6,
    "parentId": 47,
    "name": "Inactivate Role",
    "code": "Inactivate_Role",
    "description": "Allows user to inactivate the role if s/he has view all roles permission.",
    "sequence": 4
  },
  {
    "id": 51,
    "moduleId": 7,
    "parentId": 0,
    "name": "View System Management",
    "code": "View_System_Management",
    "description": "Allows user to view system management option within the system.",
    "sequence": 1
  },
  {
    "id": 52,
    "moduleId": 7,
    "parentId": 51,
    "name": "Job types Management",
    "code": "Job_types_Management",
    "description": "Allows user to operate job type management if s/he has view system management permission.",
    "sequence": 2
  },
  {
    "id": 53,
    "moduleId": 7,
    "parentId": 51,
    "name": "Location Management",
    "code": "Location_Management",
    "description": "Allows user to operate location management if s/he has view system management permission.",
    "sequence": 3
  },
  {
    "id": 54,
    "moduleId": 7,
    "parentId": 51,
    "name": "Level Management",
    "code": "Level_Management",
    "description": "Allows user to operate level management if s/he has view system management permission.",
    "sequence": 4
  },
  {
    "id": 55,
    "moduleId": 7,
    "parentId": 51,
    "name": "Task Type Management",
    "code": "Task_Type_Management",
    "description": "Allows user to operate task type management if s/he has view system management permission.",
    "sequence": 5
  },
  {
    "id": 56,
    "moduleId": 7,
    "parentId": 51,
    "name": "Certificate Type Management",
    "code": "Certificate_Type_Management",
    "description": "Allows user to operate certificate type management if s/he has view system management permission.",
    "sequence": 6
  },
  {
    "id": 57,
    "moduleId": 7,
    "parentId": 51,
    "name": "Note Type Management",
    "code": "Note_Type_Management",
    "description": "Allows user to operate note type management if s/he has view system management permission.",
    "sequence": 7
  },
  {
    "id": 58,
    "moduleId": 7,
    "parentId": 51,
    "name": "Skill Management",
    "code": "Training_Management",
    "description": "Allows user to operate skill management if s/he has view system management permission.",
    "sequence": 8
  },
  {
    "id": 59,
    "moduleId": 7,
    "parentId": 51,
    "name": "Skill Category Management",
    "code": "Training_Category_Management",
    "description": "Allows user to operate skill category management if s/he has view system management permission.",
    "sequence": 9
  },
  {
    "id": 60,
    "moduleId": 7,
    "parentId": 51,
    "name": "Interaction Factor Management",
    "code": "Interaction_Factor_Management",
    "description": "Allows user to operate interaction factor management if s/he has view system management permission.",
    "sequence": 10
  },
  {
    "id": 61,
    "moduleId": 8,
    "parentId": 0,
    "name": "View Configured Report List",
    "code": "View_Configured_Report_List",
    "description": "Allows user to view Daily report configuration menu option.",
    "sequence": 1
  },
  {
    "id": 62,
    "moduleId": 8,
    "parentId": 61,
    "name": "Create Report",
    "code": "Create_Report",
    "description": "Allows user to create report if s/he has view configured report list permission.",
    "sequence": 2
  },
  {
    "id": 63,
    "moduleId": 8,
    "parentId": 61,
    "name": "Edit Report",
    "code": "Edit_Report",
    "description": "Allows user to edit report if s/he has view configured report list permission.",
    "sequence": 3
  },
  {
    "id": 64,
    "moduleId": 8,
    "parentId": 61,
    "name": "Inactivate Report",
    "code": "Inactivate_Report",
    "description": "Allows user to inactivate report if s/he has view configured report list permission.",
    "sequence": 4
  },
  {
    "id": 65,
    "moduleId": 8,
    "parentId": 61,
    "name": "Clone Report",
    "code": "Clone_Report",
    "description": "Allows user to clone report if s/he has view configured report list permission.",
    "sequence": 5
  },
  {
    "id": 66,
    "moduleId": 9,
    "parentId": 0,
    "name": "Receive Daily Report Digest",
    "code": "Receive_Daily_Report_Digest",
    "description": "Allows user to receive daily report digest over email.",
    "sequence": 1
  },
  {
    "id": 67,
    "moduleId": 9,
    "parentId": 0,
    "name": "View Assigned Reports",
    "code": "View_Assigned_Reports",
    "description": "Allows user to view assigned report for the location.",
    "sequence": 2
  },
  {
    "id": 68,
    "moduleId": 9,
    "parentId": 67,
    "name": "Submit Daily Report",
    "code": "Submit_Daily_Report",
    "description": "Allows user to submit report if s/he has view assigned reports permission.",
    "sequence": 3
  },
  {
    "id": 69,
    "moduleId": 9,
    "parentId": 0,
    "name": "View Report History",
    "code": "View_Report_History",
    "description": "Allows user to view reports that are submitted.",
    "sequence": 4
  },
  {
    "id": 70,
    "moduleId": 10,
    "parentId": 0,
    "name": "Skill Assessment List",
    "code": "Training_List",
    "description": "Allows user to view skill assessment report menu option within the system.",
    "sequence": 1
  },
  {
    "id": 71,
    "moduleId": 10,
    "parentId": 70,
    "name": "Export Excel Skill Assessment",
    "code": "Export_Excel_Training",
    "description": "Allows user to export excel if s/he has Skill Assessment Report permission.",
    "sequence": 2
  },
  {
    "id": 72,
    "moduleId": 11,
    "parentId": 0,
    "name": "View Points History - All Team Members",
    "code": "View_Points_History-All_Employee",
    "description": "Allows user to view points history menu option within the system.",
    "sequence": 1
  },
  {
    "id": 73,
    "moduleId": 5,
    "parentId": 0,
    "name": "View Competition Dashboard",
    "code": "View_Competition_Dashboard",
    "description": "Allows user to view competition history on Dashboard.",
    "sequence": 1
  },
  {
    "id": 74,
    "moduleId": 12,
    "parentId": 0,
    "name": "Manage Company Account",
    "code": "Manage_company_account",
    "description": "Allow user to view the company account page and make required changes. ",
    "sequence": 1
  },
  {
    "id": 75,
    "moduleId": 13,
    "parentId": 0,
    "name": "Manage Configurations",
    "code": "Manage_configurations",
    "description": "Allow user to view the configurations menu item within the main menu and make required changes.",
    "sequence": 1
  },
  {
    "id": 76,
    "moduleId": 13,
    "parentId": 0,
    "name": "View Configured announcement List",
    "code": "View_Configured_Announcement",
    "description": "Allows user to view Configure button available on announcements sidebar",
    "sequence": 1
  },
  {
    "id": 77,
    "moduleId": 13,
    "parentId": 0,
    "name": "Create Announcement",
    "code": "Create_Announcement",
    "description": "Allows user to create announcement",
    "sequence": 2
  },
  {
    "id": 78,
    "moduleId": 13,
    "parentId": 0,
    "name": "Edit Announcement",
    "code": "Edit_Announcement",
    "description": "Allows user to edit announcement",
    "sequence": 3
  },
  {
    "id": 79,
    "moduleId": 13,
    "parentId": 0,
    "name": "Inactivate Announcement",
    "code": "Inactive_Announcement",
    "description": "Allows user to inactivate announcement",
    "sequence": 4
  },
  {
    "id": 80,
    "moduleId": 13,
    "parentId": 0,
    "name": "Impersonate Team Members",
    "code": "Impersonate_Employee",
    "description": "Allows user to login to other team member profile",
    "sequence": 2
  },
  {
    "id": 81,
    "moduleId": 1,
    "parentId": 0,
    "name": "Edit Team Member ID",
    "code": "Edit_Team_Member_ID",
    "description": "Allows user to edit team member ID if he has edit team member",
    "sequence": 9
  },
  {
    "id": 82,
    "moduleId": 7,
    "parentId": 0,
    "name": "Profile Details Management",
    "code": "Dynamic_Questions_Management",
    "description": "Allows user to operate profile details management if s/he has view system management permission",
    "sequence": 11
  },
  {
    "id": 83,
    "moduleId": 2,
    "parentId": 0,
    "name": "Edit Profile Details",
    "code": "Edit_Dynamic_Questions",
    "description": "Allows user to edit profile detail if he has Edit Information permission",
    "sequence": 22
  },
  {
    "id": 84,
    "moduleId": 15,
    "parentId": 0,
    "name": "View Certificate Report",
    "code": "View_Certificate_Report",
    "description": "Allows user to view certificate report menu option within the system.",
    "sequence": 1
  },
  {
    "id": 85,
    "moduleId": 15,
    "parentId": 84,
    "name": "Export Certificate Report",
    "code": "Export_Certificate_Report",
    "description": "Allows user to export excel if he has ‘View Certificate Report’ permission.",
    "sequence": 1
  },
  {
    "id": 86,
    "moduleId": 15,
    "parentId": 0,
    "name": "Receive Certificate Report Digest",
    "code": "Receive_Certificate_Report_Digest",
    "description": "Allows the user to receive certificate report digest on monthly basis over email.",
    "sequence": 1
  },
  {
    "id": 87,
    "moduleId": 1,
    "parentId": 0,
    "name": "Review Check-in",
    "code": "Review_Check_in",
    "description": "Allow user to review check-in of team members.",
    "sequence": 10
  },
  {
    "id": 88,
    "moduleId": 13,
    "parentId": 0,
    "name": "View All Locations",
    "code": "View_All_Locations",
    "description": "Allow user to view all locations",
    "sequence": 3
  },
  {
    "id": 89,
    "moduleId": 13,
    "parentId": 0,
    "name": "View All Job Types",
    "code": "View_All_JobTypes",
    "description": "Allow user to view all job types",
    "sequence": 4
  },
  {
    "id": 90,
    "moduleId": 7,
    "parentId": 0,
    "name": "360 Feedback Management",
    "code": "360_Feedback_Management",
    "description": "Allows user to operate 360 feedback management if s/he has view system management permission",
    "sequence": 12
  },
  {
    "id": 91,
    "moduleId": 17,
    "parentId": 0,
    "name": "View Manager Report",
    "code": "View_Manager_Report",
    "description": "Allow user to view manager report if s/he has permission",
    "sequence": 1
  },
  {
    "id": 92,
    "moduleId": 17,
    "parentId": 0,
    "name": "View Location Report",
    "code": "View_Location_Report",
    "description": "Allow user to view location report if s/he has permission",
    "sequence": 2
  },
  {
    "id": 93,
    "moduleId": 17,
    "parentId": 0,
    "name": "Receive Weekly Digest",
    "code": "Receive_Weekly_Digest",
    "description": "Allow user to receive weekly 360 feedback report digest over email",
    "sequence": 3
  },
  {
    "id": 94,
    "moduleId": 17,
    "parentId": 0,
    "name": "View non-Anonymous Feedback Report",
    "code": "View_nonAnonymous_Feedback_Report",
    "description": "Allow user to view 360 feedback report in non-anonymous manner",
    "sequence": 4
  },
  {
    "id": 95,
    "moduleId": 13,
    "parentId": 0,
    "name": "Expose API",
    "code": "Expose_API",
    "description": "Allows user to view authentication key",
    "sequence": 5
  },
  {
    "id": 96,
    "moduleId": 4,
    "parentId": 36,
    "name": "Assign Skill Review",
    "code": "Assign_Skill_Review",
    "description": "Allows user to assign a skill review if s/he has access task permission.",
    "sequence": 10
  },
  {
    "id": 97,
    "moduleId": 2,
    "parentId": 10,
    "name": "Assign Skill Review",
    "code": "Assign_Skill_Review_Employee",
    "description": "Allows user to assign a skill review if s/he has access task permission.",
    "sequence": 23
  },
  {
    "id": 98,
    "moduleId": 12,
    "parentId": 0,
    "name": "Manage Automations",
    "code": "Manage_Automations",
    "description": "Allow user to manage automations in the account",
    "sequence": 2
  },
  {
    "id": 99,
    "moduleId": 12,
    "parentId": 0,
    "name": "Manage Integrations",
    "code": "Manage_Integrations",
    "description": "Allow user to manage integrations in the account",
    "sequence": 3
  },
  {
    "id": 100,
    "moduleId": 18,
    "parentId": 0,
    "name": "View Report Cards",
    "code": "View_Report_Cards",
    "description": "Allows user to view report cards module in menu",
    "sequence": 1
  },
  {
    "id": 101,
    "moduleId": 7,
    "parentId": 51,
    "name": "Rating Scale Management",
    "code": "Rating_Scale_Management",
    "description": "Permission to manage N-level rating scale",
    "sequence": 24
  },
  {
    "id": 102,
    "moduleId": 12,
    "parentId": 0,
    "name": "Manage Resources",
    "code": "Manage_Resources",
    "description": "Allow user to manage resources",
    "sequence": 4
  },
  {
    "id": 103,
    "moduleId": 19,
    "parentId": 0,
    "name": "Incident Report Management",
    "code": "Incident_Report_Management",
    "description": "Permission to manage incident reports",
    "sequence": 1
  },
  {
    "id": 104,
    "moduleId": 19,
    "parentId": 103,
    "name": "Submit Incident Statement",
    "code": "Submit_Incident_Statement",
    "description": "Permission to submit an incident statement",
    "sequence": 2
  },
  {
    "id": 105,
    "moduleId": 19,
    "parentId": 103,
    "name": "View All Incidents",
    "code": "View_All_Incidents",
    "description": "Permission to view all incidents",
    "sequence": 3
  },
  {
    "id": 106,
    "moduleId": 19,
    "parentId": 103,
    "name": "Review Incidents",
    "code": "Review_Incidents",
    "description": "Permission to review incidents at assigned locations",
    "sequence": 4
  },
  {
    "id": 107,
    "moduleId": 19,
    "parentId": 103,
    "name": "Receive Incident Alerts",
    "code": "Receive_Incident_Alerts",
    "description": "Permission to receive incident manager alerts",
    "sequence": 5
  }
];

export const SEED_ROLES: SeedRole[] = [
  {
    "id": 1,
    "name": "Admin",
    "description": "Admin Role",
    "dashboard": "Manager",
    "trackPendingInteractions": false,
    "permissionIds": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44,
      45,
      46,
      47,
      48,
      49,
      50,
      51,
      52,
      53,
      54,
      55,
      56,
      57,
      58,
      59,
      60,
      61,
      62,
      63,
      64,
      65,
      66,
      67,
      68,
      69,
      70,
      71,
      72,
      73,
      74,
      75,
      76,
      77,
      78,
      79,
      80,
      81,
      82,
      83,
      84,
      85,
      86,
      87,
      88,
      89,
      90,
      91,
      92,
      93,
      94,
      95,
      96,
      97,
      98,
      101,
      103,
      104,
      105,
      106,
      107
    ]
  },
  {
    "id": 2,
    "name": "Manager",
    "description": "Manager Role",
    "dashboard": "Manager",
    "trackPendingInteractions": true,
    "permissionIds": [
      1,
      2,
      3,
      4,
      5,
      6,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      42,
      43,
      44,
      45,
      51,
      58,
      66,
      67,
      68,
      69,
      70,
      71,
      73,
      84,
      85,
      87,
      96,
      97,
      104,
      106,
      107
    ]
  },
  {
    "id": 3,
    "name": "Employee",
    "description": "Employee",
    "dashboard": "Employee",
    "trackPendingInteractions": true,
    "permissionIds": [
      1,
      2,
      10,
      11,
      13,
      14,
      16,
      21,
      25,
      26,
      34,
      43,
      67,
      68,
      73,
      104
    ]
  }
];

export const SEED_LEVELS: SeedLevel[] = [
  {
    "id": 1,
    "level": 1,
    "name": "Level 1",
    "description": "Training Period",
    "pointRangeFrom": 0,
    "pointRangeTo": 19,
    "range": 20
  },
  {
    "id": 2,
    "level": 2,
    "name": "Level 2",
    "description": "Level 2",
    "pointRangeFrom": 20,
    "pointRangeTo": 39,
    "range": 20
  },
  {
    "id": 3,
    "level": 3,
    "name": "Level 3",
    "description": "Level 3",
    "pointRangeFrom": 40,
    "pointRangeTo": 59,
    "range": 20
  },
  {
    "id": 4,
    "level": 4,
    "name": "Level 4",
    "description": "Level 4",
    "pointRangeFrom": 60,
    "pointRangeTo": 79,
    "range": 20
  },
  {
    "id": 5,
    "level": 5,
    "name": "Level 5",
    "description": "Level 5",
    "pointRangeFrom": 80,
    "pointRangeTo": 109,
    "range": 30
  },
  {
    "id": 6,
    "level": 6,
    "name": "Level 6",
    "description": "Level 6",
    "pointRangeFrom": 110,
    "pointRangeTo": 139,
    "range": 30
  },
  {
    "id": 7,
    "level": 7,
    "name": "Level 7",
    "description": "Level 7",
    "pointRangeFrom": 140,
    "pointRangeTo": 169,
    "range": 30
  },
  {
    "id": 8,
    "level": 8,
    "name": "Level 8",
    "description": "Level 8",
    "pointRangeFrom": 170,
    "pointRangeTo": 209,
    "range": 40
  },
  {
    "id": 9,
    "level": 9,
    "name": "Level 9",
    "description": "Level 9",
    "pointRangeFrom": 210,
    "pointRangeTo": 249,
    "range": 40
  },
  {
    "id": 10,
    "level": 10,
    "name": "Level 10",
    "description": "Level 10",
    "pointRangeFrom": 250,
    "pointRangeTo": 299,
    "range": 50
  }
];

export const SEED_INTERACTION_FACTORS: SeedInteractionFactor[] = [
  {
    "id": 3,
    "name": "Punctuality",
    "description": "Did the employee arrive to work on time",
    "weightedTierId": 1,
    "jobTypeIds": []
  },
  {
    "id": 4,
    "name": "Uniform",
    "description": "Is the employee wearing the appropriate uniform and is it clean and tidy?",
    "weightedTierId": 3,
    "jobTypeIds": []
  },
  {
    "id": 5,
    "name": "Attitude",
    "description": "",
    "weightedTierId": 1,
    "jobTypeIds": []
  }
];

export const SEED_NOTE_TYPES: SeedNoteType[] = [
  {
    "id": 40,
    "name": "General",
    "description": "",
    "weightedTierId": 4,
    "impactMultiplierId": 2,
    "isDefault": true,
    "sendNotification": false,
    "notifyManagementUser": false,
    "readAcknowledgement": false
  },
  {
    "id": 41,
    "name": "Praise",
    "description": "",
    "weightedTierId": 2,
    "impactMultiplierId": 1,
    "isDefault": false,
    "sendNotification": false,
    "notifyManagementUser": false,
    "readAcknowledgement": false
  },
  {
    "id": 42,
    "name": "Write Up",
    "description": "",
    "weightedTierId": 1,
    "impactMultiplierId": 1,
    "isDefault": false,
    "sendNotification": true,
    "notifyManagementUser": false,
    "readAcknowledgement": false
  },
  {
    "id": 43,
    "name": "Constructive Comment",
    "description": "Improvement areas, shouldn't impact score. ",
    "weightedTierId": 1,
    "impactMultiplierId": 2,
    "isDefault": false,
    "sendNotification": true,
    "notifyManagementUser": false,
    "readAcknowledgement": false
  },
  {
    "id": 44,
    "name": "No Shows",
    "description": "User didn't show up for a shift",
    "weightedTierId": 1,
    "impactMultiplierId": 3,
    "isDefault": false,
    "sendNotification": false,
    "notifyManagementUser": false,
    "readAcknowledgement": false
  }
];

export const QUESTION_TYPES: QuestionType[] = [
  {
    "id": 1,
    "title": "Multiple Choice",
    "fieldType": "RadioButton"
  },
  {
    "id": 2,
    "title": "Checkboxes",
    "fieldType": "Checkbox"
  },
  {
    "id": 3,
    "title": "Number",
    "fieldType": "TextField"
  },
  {
    "id": 4,
    "title": "Dynamic Entities",
    "fieldType": "DynamicEntry"
  },
  {
    "id": 5,
    "title": "Short answer",
    "fieldType": "TextField"
  },
  {
    "id": 6,
    "title": "Attachment",
    "fieldType": "FileAttachment"
  }
];

export const RELATIONS: Relation[] = [
  {
    "id": 1,
    "code": "relative",
    "name": "Relative"
  },
  {
    "id": 2,
    "code": "spouse",
    "name": "Spouse"
  },
  {
    "id": 3,
    "code": "friend",
    "name": "Friend"
  },
  {
    "id": 4,
    "code": "other",
    "name": "Other"
  }
];

export const GRADES: Grade[] = [
  {
    "id": 1,
    "name": "Poor",
    "score": 1,
    "color": "#dc3545",
    "classification": "negative"
  },
  {
    "id": 2,
    "name": "Good",
    "score": 2,
    "color": "#ffc107",
    "classification": "neutral"
  },
  {
    "id": 3,
    "name": "Excellent",
    "score": 3,
    "color": "#28a745",
    "classification": "positive"
  }
];
