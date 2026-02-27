
const notificationMessages = {
    Challenge: {
        CHALLENGE_INVITATION: {
            title: "You've been invited to a challenge!",
            body: (challengeTitle) => `You have been invited to join the challenge "${challengeTitle}".`,
        },
        CHALLENGE_REMOVAL: {
            title: "You've been removed from a challenge.",
            body: (challengeTitle) => `You have been removed from the challenge "${challengeTitle}".`,
        },
        ADMIN_CHALLENGE_INVITATION: {
            title: "A new challenge has been created.",
            body: (challengeTitle) => `A new challenge titled "${challengeTitle}" has been created.`,
        },
        ADMIN_CHALLENGE_REMOVAL: {
            title: "A challenge has been removed.",
            body: (challengeTitle) => `The challenge titled "${challengeTitle}" has been removed.`,
        },
        CHALLENGE_WINNER: {
            title: "Congratulations on winning the challenge!",
            body: (challengeTitle, position) => `Congratulations! You have secured ${position} in the challenge "${challengeTitle}".`,
        },
    }
};

export default notificationMessages;