export const responseMessages = {
  success: {
    NEW_TEAM_CREATED: "New team created successfully",
    JOIN_TEAM_SUCCESS: "Successfully joined the team",
    GET_TEAM_NAME_LIST_SUCCESS: "Successfully retrieved team name list",
    GET_MY_TEAM_SUCCESS: "Successfully retrieved your team",
    TEAM_UPDATED: "Team updated successfully",
    MEMBER_REMOVED: "Member removed successfully",
    GET_TEAM_PROFILE_SUCCESS: "Successfully retrieved team profile",
    MEMBER_ADDED: "Member added successfully",
  },
  fail: {
    INTERNAL_SERVER_ERROR: "Internal server error",
    CAPTAIN_MAIL_CANNOT_EXIST_IN_INVITATIONS:
      "Captain cannot be in invitations",
    USER_ALREADY_PARTICIPATED: "User already participated in this season",
    CAPTAIN_ALREADY_PARTICIPATED: "Captain already participated in this season",
    INVALID_TEAM_ID: "Invalid team ID",
    NOT_INVITED_TO_TEAM: "You are not invited to this team",
    USER_ALREADY_ADDED_TO_TEAM: "User already added to the team",
    TEAM_NAME_ALREADY_EXISTS: "Team name already exists in this season",
    NO_TEAM_FOUND: "No team found for the user in this season",
    NOT_TEAM_CAPTAIN: "You are not the team captain",
    USER_ALREADY_INVITED_TO_TEAM: "User already invited to the team",
    USER_NOT_IN_TEAM: "User is not in the team",
    TEAM_IS_COMPLETED: "Team is already completed",
    CANNOT_REMOVE_JOINED_MEMBER:
      "Cannot remove a member who has already joined.",
    PAYMENT_INTENT_MISSING: "Payment intent is missing",
  },
};
