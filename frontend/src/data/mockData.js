// Mock data for Situational Judgement Test
export const testData = {
  title: "Situational Judgement Test 1",
  totalQuestions: 6,
  timeInMinutes: 10,
  instructions: [
    "Choose a quiet and comfortable setting for taking the test where interruptions are unlikely. Make sure that your environment is devoid of any distractions to help keep your focus during the entire test.",
    "Ensure that your computer and Internet connection are functioning correctly. Access the test using a reliable and updated web browser.",
    "Once initiated, the timed test cannot be paused. Be ready to go through the entire session without taking breaks.",
    "Read each question thoroughly along with all provided answer choices before making your selection. Remember, there are no penalties for wrong answers.",
    "Manage your time wisely to ensure that you can attempt each question within the allotted time."
  ],
  questions: [
    {
      id: 1,
      scenario: "You are a new employee in a marketing team. Your manager has assigned you a task with a tight deadline, but you realize you don't fully understand what is expected. Several team members seem busy with their own work. How would you respond?",
      options: {
        A: "Start working on the task based on your best interpretation and hope it meets expectations.",
        B: "Approach your manager politely to ask for clarification on the task requirements and expected outcomes.",
        C: "Wait until a team member becomes available and ask them to explain what your manager wants.",
        D: "Send an email to your manager asking for written clarification to ensure you have a record of the requirements."
      }
    },
    {
      id: 2,
      scenario: "You recently submitted a paper to an upcoming professional conference that will be attended by many people from your industry and from universities globally. You have attended the conference in the past and you know it is highly regarded in the industry. The paper is a summary of some very complex research you have been undertaking with key findings that you believe people will find very interesting and useful. Upon learning that it has been accepted, your manager asks you to think about how you will present your findings in order to make the biggest impact. You only have a short time slot for your presentation. How would you respond?",
      options: {
        A: "Say that you intend to use a lot of graphics and images to try and draw out a handful of key messages.",
        B: "Say that you will spend a small amount of time introducing your approach to the research, but will mainly discuss your key findings and conclusions.",
        C: "Say that you intend to create a presentation that mirrors the wider research paper that you wrote with similar section headers.",
        D: "Ask your manager what they think would be the best approach to use based on their experience."
      }
    },
    {
      id: 3,
      scenario: "You are working on a group project with four colleagues. One team member has been consistently missing deadlines and not attending meetings. This is affecting the project timeline and team morale. The project is due in two weeks. How would you respond?",
      options: {
        A: "Report the colleague's behavior directly to your supervisor without discussing it with them first.",
        B: "Have a private conversation with the colleague to understand if there are any underlying issues and offer support.",
        C: "Redistribute their work among the remaining team members to ensure the project stays on track.",
        D: "Bring up the issue in the next team meeting so everyone can discuss it together."
      }
    },
    {
      id: 4,
      scenario: "You notice that a new process implemented by management is causing significant delays in your department's workflow. Your colleagues are frustrated, but no one has raised the issue formally. You have some ideas for improvements. How would you respond?",
      options: {
        A: "Continue following the new process exactly as instructed and wait for management to notice the issues.",
        B: "Document the specific problems and your proposed solutions, then request a meeting with your manager to discuss them.",
        C: "Start implementing your own modifications to the process to make your work more efficient.",
        D: "Discuss your concerns with colleagues and collectively decide to approach management as a group."
      }
    },
    {
      id: 5,
      scenario: "A client has sent an urgent email requesting information that you don't have access to. Your manager, who would normally handle this, is in meetings all day and unreachable. The client has emphasized that they need a response within the hour. How would you respond?",
      options: {
        A: "Wait for your manager to become available and ask them to respond to the client as soon as possible.",
        B: "Reply to the client explaining that your manager is unavailable and provide a realistic timeframe for when they can expect a response.",
        C: "Try to find someone else in the company who might have the information and coordinate a response.",
        D: "Attempt to gather what information you can and send a partial response to the client."
      }
    },
    {
      id: 6,
      scenario: "You are working in a department store. A customer approaches you to ask about a particular item they are looking for. This item was stocked in store previously. However, it was very popular and may be sold out, but the customer is adamant that they want this item. What do you do?",
      options: {
        A: "Tell the customer that you don't have the product as it is more than likely sold out.",
        B: "Check on the store system to see if the item is in stock and apologize if it isn't.",
        C: "Check on the system to see if the item is in stock. If it isn't, try to find an alternative item similar to what the customer is looking for.",
        D: "Give the customer a generic area to look and hope that they find what they're looking for."
      }
    }
  ]
};
