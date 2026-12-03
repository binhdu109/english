export type ToeicPart = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type ToeicSkill = 'Listening' | 'Reading';

export interface ToeicTestQuestion {
  id: string;
  part: ToeicPart;
  skill: ToeicSkill;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  audioScript?: string;
  stimulus?: string;
}

export interface ToeicPartMetadata {
  part: ToeicPart;
  skill: ToeicSkill;
  itemCount: number;
}

type Entry = [prompt: string, options: string[], answerIndex: number, explanation: string];

const makeQuestion = (
  part: ToeicPart,
  skill: ToeicSkill,
  index: number,
  entry: Entry,
  extras: Pick<ToeicTestQuestion, 'audioScript' | 'stimulus'> = {},
): ToeicTestQuestion => {
  const shift = (index * 3 + part) % entry[1].length;
  const options = entry[1].map((_, optionIndex) => entry[1][(optionIndex + shift) % entry[1].length]);
  return {
    id: `${skill === 'Listening' ? 'L' : 'R'}${part}-${String(index + 1).padStart(2, '0')}`,
    part,
    skill,
    prompt: entry[0],
    options,
    answer: entry[1][entry[2]],
    explanation: entry[3],
    ...extras,
  };
};

export const toeicListeningReadingParts: ToeicPartMetadata[] = [
  { part: 1, skill: 'Listening', itemCount: 6 },
  { part: 2, skill: 'Listening', itemCount: 25 },
  { part: 3, skill: 'Listening', itemCount: 39 },
  { part: 4, skill: 'Listening', itemCount: 30 },
  { part: 5, skill: 'Reading', itemCount: 30 },
  { part: 6, skill: 'Reading', itemCount: 16 },
  { part: 7, skill: 'Reading', itemCount: 54 },
];

const part1: Entry[] = [
  ['Which statement best describes the scene?', ['A clerk is arranging books on a shelf.', 'A customer is paying at a register.', 'A delivery driver is unloading boxes.', 'A child is reading beside a window.'], 0, 'The scene description shows a clerk placing books on a shelf.'],
  ['Which statement best describes the scene?', ['Several people are boarding a bus.', 'A mechanic is inspecting a bicycle.', 'A passenger is checking a departure board.', 'A vendor is serving coffee.'], 2, 'The displayed departure board is the scene’s defining detail.'],
  ['Which statement best describes the scene?', ['A gardener is watering potted plants.', 'A chef is setting a dining table.', 'A worker is painting a fence.', 'A shopper is selecting fruit.'], 0, 'The scene describes a gardener watering plants.'],
  ['Which statement best describes the scene?', ['A technician is repairing a ceiling light.', 'A woman is presenting a chart to colleagues.', 'Two people are moving a filing cabinet.', 'A group is waiting outside an office.'], 1, 'The woman is presenting information to coworkers.'],
  ['Which statement best describes the scene?', ['A cyclist is locking a bicycle near a rack.', 'A man is washing a car in a driveway.', 'A courier is collecting a parcel.', 'A couple is walking along a beach.'], 0, 'The bicycle is being secured to a rack.'],
  ['Which statement best describes the scene?', ['A musician is tuning a guitar onstage.', 'A customer is trying on a jacket.', 'A tailor is measuring a sleeve.', 'A shop assistant is folding clothes.'], 3, 'The shop assistant is folding garments in the scene.'],
];

const part2: Entry[] = [
  ['Where should I leave the signed contract?', ['On Ms. Chen’s desk, please.', 'It was signed yesterday.', 'The contract is six pages long.'], 0, 'The first response gives a location, which answers “where.”'],
  ['When does the afternoon workshop begin?', ['In the large conference room.', 'At one-thirty, according to the schedule.', 'The workshop covers budgeting.'], 1, 'A time is the appropriate response to “when.”'],
  ['Who is leading the site tour?', ['The new safety coordinator.', 'It lasts about an hour.', 'By the north entrance.'], 0, 'The first response identifies the person leading the tour.'],
  ['Why was the shipment delayed?', ['Because the road was closed overnight.', 'It contains twelve cartons.', 'Please sign for it here.'], 0, 'The response gives a reason for the delay.'],
  ['How can I reserve a meeting room?', ['Use the booking page on the intranet.', 'The room has a projector.', 'It was reserved for Thursday.'], 0, 'The first response explains the method for reserving a room.'],
  ['Which printer is available for color copies?', ['The one beside the supply cabinet.', 'A dozen copies, please.', 'Color ink is on order.'], 0, 'The response identifies the printer by location.'],
  ['Would you prefer the train or a rental car?', ['The train; parking is difficult downtown.', 'The rental desk closes at six.', 'I traveled there last spring.'], 0, 'The speaker selects the train and gives a reason.'],
  ['Could you send me the revised agenda?', ['Certainly, I’ll email it this morning.', 'The agenda has five sections.', 'At the reception desk.'], 0, 'The response accepts the request and says how it will be fulfilled.'],
  ['How many applicants will be interviewed today?', ['Four, starting after lunch.', 'The interview room is upstairs.', 'They applied online.'], 0, 'The response states the number of applicants.'],
  ['Is the cafeteria open during the renovation?', ['Yes, meals are being served in the west hall.', 'The renovation should take a month.', 'I usually bring lunch.'], 0, 'The first response directly confirms that meals are available elsewhere.'],
  ['What did the auditor ask us to provide?', ['Copies of last quarter’s invoices.', 'She arrived before noon.', 'The audit is nearly complete.'], 0, 'The first response names the requested documents.'],
  ['Where can visitors pick up their badges?', ['At the security counter in the lobby.', 'They should wear them all day.', 'The visitor list is current.'], 0, 'The response supplies the pickup location.'],
  ['Why don’t we move the call to Friday?', ['That works; I’ll update the invitation.', 'The call lasted twenty minutes.', 'Friday’s report is on your chair.'], 0, 'The response agrees to the proposed rescheduling.'],
  ['Which route avoids the road construction?', ['Take Harbor Street and turn at the library.', 'The construction crew starts at seven.', 'It is about three kilometers away.'], 0, 'The response provides an alternate route.'],
  ['Who approved the updated design?', ['The product team signed off this morning.', 'It uses a brighter shade of blue.', 'The design is in the shared folder.'], 0, 'The response identifies the approving group.'],
  ['When will the replacement monitor arrive?', ['The supplier expects it on Tuesday.', 'It is compatible with your laptop.', 'The monitor in room four works.'], 0, 'The response gives an expected arrival day.'],
  ['Could the presentation be shortened to ten minutes?', ['Yes, I can remove two of the examples.', 'The presentation is in the folder.', 'Ten people attended last time.'], 0, 'The speaker agrees and explains how to shorten it.'],
  ['How often is the equipment inspected?', ['Every three months by the maintenance team.', 'The equipment is in storage.', 'It passed the last inspection.'], 0, 'The response states the inspection frequency.'],
  ['What time should we meet the client at the station?', ['Let’s meet by the ticket gates at 9:15.', 'The client works in marketing.', 'The station has three platforms.'], 0, 'The response proposes a specific meeting time and place.'],
  ['Did you receive the updated price list?', ['Yes, it came with this morning’s email.', 'The prices are listed by category.', 'I will update the list next week.'], 0, 'The response confirms receipt.'],
  ['Why is the loading entrance closed?', ['A new ramp is being installed there.', 'The entrance is around the corner.', 'The delivery is scheduled for noon.'], 0, 'The response gives the reason the entrance is closed.'],
  ['Which candidate has experience with translation software?', ['Mina Patel; she used it at her previous firm.', 'The candidate interviews begin at ten.', 'We received applications yesterday.'], 0, 'The response names the candidate and supporting experience.'],
  ['Would you like the report as a spreadsheet or a PDF?', ['A spreadsheet, so I can sort the figures.', 'The report covers annual sales.', 'Please send it to the whole team.'], 0, 'The speaker chooses a spreadsheet and explains why.'],
  ['Where did you put the spare access cards?', ['In the labeled drawer by reception.', 'There are two cards left.', 'Access is available until eight.'], 0, 'The response gives the cards’ location.'],
  ['How soon can the technician check the heating system?', ['She can come tomorrow morning.', 'The system is on the roof.', 'It has been running quietly.'], 0, 'The response gives the earliest service time.'],
];

const part3Groups: [string, Entry[]][] = [
  ['Woman: The east elevator is out of service again. Man: I’ll put a notice in the lobby and call building maintenance. Woman: Thanks. Our visitors can use the west elevator in the meantime.', [
    ['What problem do the speakers discuss?', ['An elevator is not working.', 'A lobby is being repainted.', 'Visitors have arrived early.', 'A meeting room is unavailable.'], 0, 'The woman says the east elevator is out of service.'],
    ['What will the man do?', ['Call the building maintenance team.', 'Escort visitors to the lobby.', 'Reschedule the afternoon meeting.', 'Inspect the west elevator himself.'], 0, 'He says he will call building maintenance.'],
    ['What can visitors use meanwhile?', ['The west elevator.', 'The service stairs.', 'The loading entrance.', 'A temporary reception desk.'], 0, 'The woman directs visitors to the west elevator.'],
  ]],
  ['Man: The supplier sent the wrong size of storage labels. Woman: That explains why they do not fit our bins. Man: I’ll request an exchange before the warehouse closes.', [
    ['What was delivered incorrectly?', ['Storage labels.', 'Packing tape.', 'Plastic bins.', 'Shipping forms.'], 0, 'The man says the supplier sent labels of the wrong size.'],
    ['Why are the labels unsuitable?', ['They do not fit the bins.', 'Their color is hard to read.', 'They arrived after closing.', 'They have no adhesive backing.'], 0, 'The woman says they do not fit the bins.'],
    ['What will the man do next?', ['Request an exchange.', 'Measure the warehouse.', 'Order new storage bins.', 'Contact a different supplier.'], 0, 'He will request an exchange before closing.'],
  ]],
  ['Woman: I have moved the product demonstration to Room 204 because the larger screen is there. Man: Should I tell the sales representatives? Woman: Yes, and please ask them to arrive ten minutes early to test the connection.', [
    ['Why was the demonstration moved?', ['Room 204 has a larger screen.', 'The original room is being cleaned.', 'The sales team requested more seats.', 'A technician is using the other room.'], 0, 'The larger screen in Room 204 prompted the change.'],
    ['Who should be informed?', ['The sales representatives.', 'The building manager.', 'The product designers.', 'The catering staff.'], 0, 'The woman asks him to tell the sales representatives.'],
    ['What should the representatives do?', ['Arrive early to test the connection.', 'Bring printed product catalogs.', 'Meet the technician downstairs.', 'Send their questions in advance.'], 0, 'They are asked to arrive ten minutes early for a connection test.'],
  ]],
  ['Man: The client has approved the draft brochure, but she wants the address corrected. Woman: I can fix it before lunch. Man: Great. The printer needs the final file by three this afternoon.', [
    ['What has the client approved?', ['A draft brochure.', 'A revised contract.', 'A new office address.', 'A print schedule.'], 0, 'The client approved the draft brochure.'],
    ['What change is needed?', ['Correcting an address.', 'Replacing a product photo.', 'Changing the paper color.', 'Adding a price list.'], 0, 'The client wants the address corrected.'],
    ['When is the final file due?', ['By three this afternoon.', 'Before lunch tomorrow.', 'At the end of the week.', 'At noon today.'], 0, 'The printer needs it by three this afternoon.'],
  ]],
  ['Woman: The training session is full, so I added a second date next Wednesday. Man: Do the new employees need to register again? Woman: No, I transferred their names to the new session.', [
    ['Why was another session added?', ['The first one reached capacity.', 'The instructor requested a new topic.', 'The room is being renovated.', 'Several employees are traveling.'], 0, 'The original training session is full.'],
    ['When is the additional session?', ['Next Wednesday.', 'This Friday.', 'The following Monday.', 'Tomorrow afternoon.'], 0, 'The woman says the second date is next Wednesday.'],
    ['What happened to the new employees’ registrations?', ['Their names were transferred.', 'They were canceled automatically.', 'They must register in person.', 'They were moved to the first session.'], 0, 'The woman transferred their names to the new session.'],
  ]],
  ['Man: The monthly sales figures are ready, but two regional totals look unusually low. Woman: I’ll check whether those offices submitted their late orders. Man: Please let me know before I send the report to finance.', [
    ['What is ready?', ['Monthly sales figures.', 'A regional travel plan.', 'A finance department budget.', 'An order delivery schedule.'], 0, 'The man says the monthly sales figures are ready.'],
    ['What will the woman investigate?', ['Whether late orders were submitted.', 'Why the finance report was delayed.', 'How the offices hired new staff.', 'When the next sales meeting starts.'], 0, 'She will check for late orders from two offices.'],
    ['When does the man need an update?', ['Before sending the report to finance.', 'After the next monthly meeting.', 'When the orders are delivered.', 'By the end of the quarter.'], 0, 'He asks her to report back before he sends it.'],
  ]],
  ['Woman: The café downstairs is closed for a plumbing repair. Man: Then we should order lunch from the bakery across the street. Woman: Good idea. Their menu is online, so everyone can choose before the noon call.', [
    ['Why is the café closed?', ['It needs a plumbing repair.', 'It is changing its menu.', 'Its staff are attending a meeting.', 'It has run out of food.'], 0, 'The woman says a plumbing repair has closed the café.'],
    ['What do the speakers decide to do?', ['Order from a nearby bakery.', 'Wait until the café reopens.', 'Bring lunch from home tomorrow.', 'Move the noon call to a restaurant.'], 0, 'They decide to order lunch from the bakery.'],
    ['How can people see the menu?', ['Online.', 'On a notice by the elevator.', 'In a printed newsletter.', 'At the reception desk.'], 0, 'The woman says the menu is online.'],
  ]],
  ['Man: I cannot open the project folder from my tablet. Woman: Your account may still be linked to the old department. I’ll ask IT to update your access after our meeting.', [
    ['What difficulty does the man have?', ['Opening a project folder.', 'Charging his tablet.', 'Finding the meeting room.', 'Editing a project schedule.'], 0, 'He cannot open the project folder on his tablet.'],
    ['What may have caused the difficulty?', ['His account is linked to an old department.', 'The tablet has no internet connection.', 'The project folder was deleted.', 'His password has expired.'], 0, 'The woman suspects the account is linked to his old department.'],
    ['What will the woman do?', ['Ask IT to update his access.', 'Replace his tablet after the meeting.', 'Move the folder to a new project.', 'Send him a printed copy.'], 0, 'She will ask IT to update his access.'],
  ]],
  ['Woman: The conference registration includes breakfast, but not the evening reception. Man: I’ll add the reception ticket for our two presenters. Woman: Please do; they are scheduled to speak just before it begins.', [
    ['What is included in the registration?', ['Breakfast.', 'An evening reception ticket.', 'A hotel room.', 'Transportation to the venue.'], 0, 'The woman says breakfast is included.'],
    ['What will the man purchase?', ['Reception tickets for two presenters.', 'Breakfast for the conference staff.', 'A second registration for himself.', 'Train tickets for the speakers.'], 0, 'He will add the reception ticket for two presenters.'],
    ['When are the presenters scheduled to speak?', ['Just before the reception.', 'During breakfast.', 'At the end of the conference.', 'After the afternoon workshop.'], 0, 'They speak just before the reception begins.'],
  ]],
  ['Man: The north parking lot is reserved for the film crew tomorrow. Woman: I’ll tell the visiting consultants to use the garage on Pine Street. Man: Please include the garage entrance on their arrival instructions.', [
    ['What will happen in the north parking lot?', ['A film crew will use it.', 'It will be resurfaced.', 'Visitors will collect parking permits.', 'A delivery truck will be unloaded.'], 0, 'The lot is reserved for the film crew.'],
    ['Where should the consultants park?', ['In the garage on Pine Street.', 'In the north parking lot.', 'Behind the conference center.', 'Along the east entrance.'], 0, 'They are directed to the Pine Street garage.'],
    ['What should the woman add to the instructions?', ['The garage entrance location.', 'A map of the film set.', 'The consultants’ vehicle numbers.', 'The parking lot closing time.'], 0, 'The man asks her to include the garage entrance.'],
  ]],
  ['Woman: Our volunteer orientation slides still show last year’s contact number. Man: I’ll replace it with the new hotline and check the printed handouts too. Woman: Please finish by Thursday; the first group arrives Friday morning.', [
    ['What is incorrect in the slides?', ['A contact number.', 'A meeting date.', 'A volunteer photograph.', 'A room number.'], 0, 'The slides show last year’s contact number.'],
    ['What else will the man check?', ['Printed handouts.', 'The volunteer schedule.', 'The building’s phone system.', 'The orientation room.'], 0, 'He says he will check the printed handouts too.'],
    ['When does the work need to be finished?', ['By Thursday.', 'Friday afternoon.', 'Before the end of the month.', 'Wednesday morning.'], 0, 'The woman asks him to finish by Thursday.'],
  ]],
  ['Man: The return package is still at reception. Woman: I thought the courier was collecting it yesterday. Man: They changed the pickup to this afternoon, so I’ll leave the signed label with security.', [
    ['Where is the return package?', ['At reception.', 'In the warehouse.', 'With the courier.', 'In the mail room.'], 0, 'The man says it is still at reception.'],
    ['When will the courier collect it?', ['This afternoon.', 'Yesterday morning.', 'Tomorrow at noon.', 'On Friday.'], 0, 'The pickup was changed to this afternoon.'],
    ['What will the man leave with security?', ['A signed label.', 'A replacement package.', 'A delivery schedule.', 'A payment receipt.'], 0, 'He will leave the signed label with security.'],
  ]],
  ['Woman: The design review is scheduled for Thursday, but I have a client visit that morning. Man: I can move it to 2 P.M. if the engineering team is available. Woman: I’ll check with them and update the calendar invitation.', [
    ['What conflict does the woman mention?', ['A client visit overlaps with the review.', 'The engineering team is out of town.', 'A calendar invitation was deleted.', 'The design is not ready.'], 0, 'The client visit is scheduled for the same morning as the review.'],
    ['What does the man suggest?', ['Moving the review to 2 P.M.', 'Canceling the client visit.', 'Asking the client to join the review.', 'Sending the design by email.'], 0, 'He suggests moving the review to 2 P.M.'],
    ['What will the woman do next?', ['Check the engineering team’s availability.', 'Call the client to change the visit.', 'Prepare a new design draft.', 'Book a different conference room.'], 0, 'She will check with the engineering team before updating the invitation.'],
  ]],
];

const part4Groups: [string, Entry[]][] = [
  ['Attention, staff. The west entrance will be closed from 6 P.M. today while new access gates are installed. Please use the main lobby entrance. The work is expected to be complete by 7 A.M. tomorrow.', [
    ['What is being installed?', ['Access gates.', 'A new elevator.', 'Office lighting.', 'A security camera system.'], 0, 'The announcement says new access gates are being installed.'],
    ['Which entrance should staff use?', ['The main lobby entrance.', 'The west entrance.', 'The loading dock.', 'The parking garage entrance.'], 0, 'Staff are directed to the main lobby.'],
    ['When is the work expected to finish?', ['By 7 A.M. tomorrow.', 'At 6 P.M. tomorrow.', 'At noon today.', 'By the end of the week.'], 0, 'The work is expected to finish by 7 A.M. tomorrow.'],
  ]],
  ['Welcome to the Riverside Design Fair. This afternoon, local studios will demonstrate sustainable packaging in Hall B. Visitors can collect a schedule near the registration desk, and the demonstration begins at two o’clock.', [
    ['What is the fair featuring?', ['Sustainable packaging demonstrations.', 'A furniture auction.', 'A local food competition.', 'A lecture on river conservation.'], 0, 'The announcement highlights sustainable packaging.'],
    ['Where can visitors get a schedule?', ['Near the registration desk.', 'Outside Hall B.', 'At the café entrance.', 'In the main parking area.'], 0, 'Schedules are available near registration.'],
    ['When does the demonstration begin?', ['At two o’clock.', 'At one o’clock.', 'At three-thirty.', 'At four o’clock.'], 0, 'The demonstration begins at two.'],
  ]],
  ['This is a reminder from the human resources office. Employees who want to join the mentoring program should submit the online form by September 12. Participants will be matched with a mentor during the final week of the month.', [
    ['What is the announcement about?', ['A mentoring program.', 'A new health insurance plan.', 'An employee award ceremony.', 'A management vacancy.'], 0, 'The office is inviting employees to join the mentoring program.'],
    ['How should employees apply?', ['Submit an online form.', 'Call the human resources office.', 'Attend a meeting in person.', 'Send a letter to a mentor.'], 0, 'Applicants should submit the online form.'],
    ['When will participants be matched?', ['During the final week of the month.', 'On September 12.', 'At the start of the next month.', 'During the first week of September.'], 0, 'Matching is scheduled for the final week of the month.'],
  ]],
  ['Passengers on the 8:40 train to Lakeview should note that it will depart from Platform 6 today instead of Platform 4. The service is running on schedule. Please keep the platform clear until boarding is announced.', [
    ['What change is announced?', ['A different departure platform.', 'A later departure time.', 'A canceled train service.', 'A revised ticket price.'], 0, 'The train will depart from Platform 6 instead of Platform 4.'],
    ['What is the train’s destination?', ['Lakeview.', 'Riverside.', 'Northport.', 'Hillcrest.'], 0, 'The announcement names Lakeview as the destination.'],
    ['What are passengers asked to do?', ['Keep the platform clear until boarding.', 'Wait inside the ticket office.', 'Board immediately at Platform 4.', 'Purchase a new ticket.'], 0, 'Passengers should keep the platform clear until boarding is announced.'],
  ]],
  ['Thank you for calling Green Street Pharmacy. Our regular weekday hours are 8 A.M. to 8 P.M. On Saturdays, we close at 5 P.M. Prescription refills can be requested through our website at any time.', [
    ['What information is provided?', ['The pharmacy’s operating hours.', 'The location of a new clinic.', 'A list of available medicines.', 'The date of a health seminar.'], 0, 'The message gives weekday and Saturday hours.'],
    ['When does the pharmacy close on Saturdays?', ['At 5 P.M.', 'At 8 P.M.', 'At 6 P.M.', 'At noon.'], 0, 'Saturday closing time is 5 P.M.'],
    ['How can callers request a refill?', ['Through the website.', 'By visiting on Sunday.', 'By leaving a message at the clinic.', 'By sending a paper form.'], 0, 'Refills can be requested through the website.'],
  ]],
  ['The annual staff picnic will take place at Maple Park on June 18. Shuttle buses will leave the office every half hour beginning at 10 A.M. Please register your family members with the events team by June 10.', [
    ['Where will the picnic take place?', ['Maple Park.', 'The office courtyard.', 'Riverside Stadium.', 'The community center.'], 0, 'The picnic is at Maple Park.'],
    ['How often will shuttle buses leave?', ['Every half hour.', 'Every fifteen minutes.', 'Once an hour.', 'Every two hours.'], 0, 'Buses leave every half hour.'],
    ['What should employees do by June 10?', ['Register family members.', 'Choose a shuttle departure.', 'Bring picnic supplies.', 'Confirm their work schedule.'], 0, 'Employees should register family members by June 10.'],
  ]],
  ['A note from the facilities team: the third-floor water fountain is being replaced this morning. Drinking water is available beside the kitchen on the second floor. The new fountain should be ready for use after 1 P.M.', [
    ['What is the facilities team doing?', ['Replacing a water fountain.', 'Cleaning the third-floor kitchen.', 'Repairing an elevator.', 'Installing a coffee machine.'], 0, 'The third-floor fountain is being replaced.'],
    ['Where can people get drinking water meanwhile?', ['Beside the second-floor kitchen.', 'Near the main entrance.', 'On the fourth floor.', 'At the reception counter.'], 0, 'Water is available beside the kitchen on the second floor.'],
    ['When should the new fountain be ready?', ['After 1 P.M.', 'Before 9 A.M.', 'At noon exactly.', 'Tomorrow morning.'], 0, 'It should be ready after 1 P.M.'],
  ]],
  ['This week, the City Museum is offering free admission to its photography exhibit with any regular ticket. A curator will give a short gallery talk at 11 A.M. and again at 3 P.M. on Saturday.', [
    ['What is offered with a regular ticket?', ['Free admission to a photography exhibit.', 'A complimentary museum guidebook.', 'A free meal in the museum café.', 'A tour of the museum archives.'], 0, 'The photography exhibit is free with a regular ticket.'],
    ['Who will give the gallery talk?', ['A curator.', 'A photographer.', 'A museum director.', 'A ticket clerk.'], 0, 'A curator will lead the talk.'],
    ['When are the talks scheduled on Saturday?', ['At 11 A.M. and 3 P.M.', 'At 10 A.M. and 2 P.M.', 'At noon and 4 P.M.', 'At 1 P.M. and 5 P.M.'], 0, 'The announcement gives 11 A.M. and 3 P.M.'],
  ]],
  ['The customer service team has moved its weekly briefing to Thursday this week because the trainer is traveling on Wednesday. The meeting will still begin at 9:30 A.M. in Conference Room 2.', [
    ['What has changed?', ['The day of the weekly briefing.', 'The briefing’s duration.', 'The trainer’s job title.', 'The conference room location.'], 0, 'The briefing moved from Wednesday to Thursday.'],
    ['Why was the briefing moved?', ['The trainer is traveling.', 'The room is being renovated.', 'The team requested a later start.', 'The trainer is leading another meeting.'], 0, 'The trainer is traveling on Wednesday.'],
    ['Where will the briefing be held?', ['Conference Room 2.', 'The training center.', 'The customer service counter.', 'Conference Room 9.'], 0, 'The message keeps the meeting in Conference Room 2.'],
  ]],
  ['A message from the building manager: the fire alarm will be tested at 11 A.M. on Friday. The test should last less than five minutes. No evacuation is required, but please avoid using the elevators while the alarm sounds.', [
    ['What will happen at 11 A.M. on Friday?', ['The fire alarm will be tested.', 'The building will be evacuated.', 'The elevators will be inspected.', 'A safety seminar will begin.'], 0, 'The manager announces a fire alarm test.'],
    ['How long is the test expected to last?', ['Less than five minutes.', 'About fifteen minutes.', 'Until noon.', 'More than an hour.'], 0, 'The message says it should last less than five minutes.'],
    ['What should people avoid doing during the test?', ['Using the elevators.', 'Leaving their offices.', 'Calling the building manager.', 'Entering the main lobby.'], 0, 'The manager asks people not to use the elevators while the alarm sounds.'],
  ]],
];

const part5: Entry[] = [
  ['The facilities manager _____ the inspection report before the building opened.', ['completed', 'complete', 'completing', 'completion'], 0, 'The past-tense verb “completed” agrees with the completed action.'],
  ['Please send the updated schedule _____ all department heads.', ['to', 'at', 'from', 'between'], 0, '“Send something to someone” is the correct construction.'],
  ['The new conference tables are both durable and _____ to move.', ['easy', 'easily', 'ease', 'eased'], 0, 'The linking verb “are” takes the adjective “easy.”'],
  ['Ms. Rivera will lead the workshop _____ the director is away.', ['while', 'unless', 'despite', 'during'], 0, '“While” introduces the time clause with a subject and verb.'],
  ['The finance team requested _____ copies of the revised budget.', ['three', 'third', 'thrice', 'threefold'], 0, '“Copies” is a countable plural noun, so the number “three” fits.'],
  ['Customers can track a delivery by entering _____ reference number online.', ['their', 'they', 'them', 'theirs'], 0, 'The possessive adjective “their” modifies “reference number.”'],
  ['The hotel’s central location makes it _____ for business travelers.', ['convenient', 'convenience', 'conveniently', 'conveniences'], 0, 'The adjective “convenient” describes the location.'],
  ['The committee will announce its decision _____ the end of the month.', ['by', 'among', 'onto', 'beside'], 0, '“By the end” expresses a deadline.'],
  ['The printer stopped working, _____ the technician replaced its power cable.', ['so', 'although', 'unless', 'whereas'], 0, '“So” correctly connects the problem to its result.'],
  ['Each applicant must _____ a writing sample with the online form.', ['submit', 'submits', 'submitted', 'submission'], 0, 'The modal “must” is followed by the base verb “submit.”'],
  ['The shipment arrived _____ than the supplier had promised.', ['earlier', 'early', 'earliest', 'more early'], 0, '“Earlier” is the comparative adverb needed before “than.”'],
  ['All visitors are asked to _____ their identification at reception.', ['present', 'presentation', 'presently', 'presented'], 0, 'The phrase “are asked to” takes the base verb “present.”'],
  ['The research team has worked _____ to meet the publication deadline.', ['closely', 'close', 'closest', 'closeness'], 0, 'The adverb “closely” modifies the verb “worked.”'],
  ['The revised policy applies to employees _____ work at the downtown office.', ['who', 'whose', 'which', 'whom'], 0, '“Who” refers to the employees as the subject of “work.”'],
  ['Please keep the receipt in a safe place _____ you need to return the item.', ['in case', 'even though', 'as soon as', 'rather than'], 0, '“In case” introduces a possible future reason for keeping the receipt.'],
  ['The company’s annual report is available _____ its public website.', ['on', 'during', 'toward', 'within'], 0, 'The usual preposition for content on a website is “on.”'],
  ['The chef prepared a _____ selection of vegetarian dishes for the event.', ['varied', 'vary', 'variety', 'variously'], 0, 'The adjective “varied” describes the selection.'],
  ['Neither the sales manager nor her assistants _____ available this afternoon.', ['are', 'is', 'was', 'be'], 0, 'With “neither…nor,” the verb agrees with the nearer plural subject “assistants.”'],
  ['The museum shop will remain open _____ the lecture has ended.', ['until', 'among', 'across', 'during'], 0, '“Until” marks the point when the shop’s hours end.'],
  ['The proposal was revised _____ the board could review the new cost estimate.', ['so that', 'because of', 'in spite of', 'as well'], 0, '“So that” introduces the purpose clause.'],
  ['Our supplier has promised a _____ delivery date for the replacement parts.', ['reliable', 'rely', 'reliably', 'reliability'], 0, 'The adjective “reliable” modifies “delivery date.”'],
  ['The gallery’s evening hours are _____ popular with local residents.', ['particularly', 'particular', 'particularity', 'particularize'], 0, 'The adverb “particularly” modifies the adjective “popular.”'],
  ['Before the interview, candidates should review the information _____ on our careers page.', ['posted', 'posting', 'posts', 'post'], 0, 'The past participle “posted” modifies “information.”'],
  ['A short orientation will help new staff become _____ with the booking system.', ['familiar', 'familiarly', 'familiarity', 'familiarize'], 0, '“Become familiar with” is the correct adjective phrase.'],
  ['The product launch was postponed _____ a delay in receiving test results.', ['because of', 'although', 'unless', 'instead'], 0, '“Because of” is followed by the noun phrase “a delay.”'],
  ['We appreciate your _____ in completing the customer survey.', ['assistance', 'assist', 'assisted', 'assistingly'], 0, 'The possessive adjective “your” is followed by the noun “assistance.”'],
  ['The meeting room is large _____ to accommodate the entire project team.', ['enough', 'too', 'much', 'such'], 0, '“Adjective + enough + to” expresses sufficient capacity.'],
  ['Mr. Okafor will review the contract _____ the legal department returns its comments.', ['once', 'despite', 'whereas', 'otherwise'], 0, '“Once” introduces the condition that the comments have been returned.'],
  ['The commuter pass offers a substantial _____ over buying daily tickets.', ['saving', 'save', 'saves', 'saved'], 0, 'The singular noun “saving” fits after “a substantial.”'],
  ['Please _____ the attached form and return it by Friday.', ['complete', 'completion', 'completing', 'completes'], 0, 'The sentence is an instruction, so it uses the base verb “complete.”'],
];

const part6Groups: [string, Entry[]][] = [
  ['To: Workshop participants\nSubject: Updated room\nThe presentation skills workshop will take place in Room 318 rather than Room 301. The new room has additional seating, and the session will still begin at 9 A.M. Please arrive a few minutes early to collect your name badge. We look forward to seeing you there.', [
    ['Choose the best completion for blank 1: “will take place in Room 318 _____ Room 301.”', ['rather than', 'in addition to', 'as soon as', 'in front of'], 0, '“Rather than” marks the replacement of the original room.'],
    ['Choose the best completion for blank 2: “The new room has _____ seating.”', ['additional', 'additionally', 'addition', 'add'], 0, 'The adjective “additional” modifies “seating.”'],
    ['Choose the best completion for blank 3: “Please arrive a few minutes early to _____ your name badge.”', ['collect', 'collection', 'collected', 'collecting'], 0, 'The infinitive “to” is followed by the base verb “collect.”'],
    ['What is the purpose of the message?', ['To inform participants of a room change.', 'To cancel a workshop session.', 'To request a presentation outline.', 'To announce a change in the start time.'], 0, 'The message announces that the workshop has moved to Room 318.'],
  ]],
  ['To: All staff\nSubject: Bicycle storage\nA covered bicycle rack is now available behind the east parking garage. Staff members may use it at no charge. Please secure bicycles with a personal lock, since the facilities team cannot provide one. The rack will be inspected each evening as part of the building’s closing routine.', [
    ['Choose the best completion for blank 1: “A covered bicycle rack is now available _____ the east parking garage.”', ['behind', 'during', 'among', 'through'], 0, '“Behind” gives the rack’s location relative to the garage.'],
    ['Choose the best completion for blank 2: “Staff members may use it _____ no charge.”', ['at', 'on', 'by', 'from'], 0, 'The set phrase is “at no charge.”'],
    ['Choose the best completion for blank 3: “secure bicycles with a personal lock, _____ the facilities team cannot provide one.”', ['since', 'unless', 'despite', 'whereas'], 0, '“Since” gives the reason staff should bring a lock.'],
    ['What will happen each evening?', ['The bicycle rack will be inspected.', 'The garage will be locked permanently.', 'Staff will receive a free lock.', 'Bicycles will be moved indoors.'], 0, 'The closing routine includes an evening inspection of the rack.'],
  ]],
  ['To: Oak Street customers\nSubject: Temporary service hours\nOur repair counter will close at 4 P.M. on Thursday for staff training. Regular store hours will not change, and the counter will reopen at 9 A.M. on Friday. We apologize for any inconvenience and encourage customers with urgent repairs to visit us earlier in the week.', [
    ['Choose the best completion for blank 1: “will close at 4 P.M. on Thursday _____ staff training.”', ['for', 'among', 'despite', 'toward'], 0, '“For” introduces the purpose of the early closing.'],
    ['Choose the best completion for blank 2: “Regular store hours will _____ change.”', ['not', 'no', 'none', 'neither'], 0, 'The adverb “not” negates the verb “will change.”'],
    ['Choose the best completion for blank 3: “customers _____ urgent repairs”', ['with', 'during', 'across', 'beside'], 0, '“With” correctly describes customers who have urgent repairs.'],
    ['When will the repair counter reopen?', ['At 9 A.M. on Friday.', 'At 4 P.M. on Thursday.', 'At 9 A.M. on Thursday.', 'At noon on Friday.'], 0, 'The notice states that the counter reopens at 9 A.M. Friday.'],
  ]],
  ['To: Project team\nSubject: Survey findings\nThank you for reviewing the customer survey results. The design group has already used your comments to prepare a revised draft. Please add any final suggestions to the shared document by Tuesday afternoon. We will discuss the remaining changes at Wednesday’s planning meeting and then send the draft to the client.', [
    ['Choose the best completion for blank 1: “has already _____ your comments”', ['used', 'use', 'using', 'uses'], 0, 'The present perfect “has” takes the past participle “used.”'],
    ['Choose the best completion for blank 2: “add any final suggestions _____ Tuesday afternoon.”', ['by', 'among', 'during', 'onto'], 0, '“By” sets the deadline for adding suggestions.'],
    ['Choose the best completion for blank 3: “We will discuss the remaining changes _____ Wednesday’s planning meeting.”', ['at', 'from', 'between', 'through'], 0, '“At” is used for a scheduled meeting.'],
    ['What will the team do after discussing the changes?', ['Send the draft to the client.', 'Conduct another customer survey.', 'Prepare the meeting room.', 'Choose a new design group.'], 0, 'The message says the draft will be sent after the discussion.'],
  ]],
];

const part7Groups: [string, Entry[]][] = [
  ['HARBORLINE HOTEL — Guest notice\nThe fitness room will be unavailable from 10 A.M. to 2 P.M. on Monday for equipment servicing. Guests may use the pool during this time. The room will reopen as soon as the inspection is complete.', [
    ['What is the notice about?', ['A temporary closure of the fitness room.', 'A change to the hotel’s check-in time.', 'A new swimming pool schedule.', 'A fitness membership discount.'], 0, 'The notice says the fitness room will be unavailable temporarily.'],
    ['When is the room scheduled to be serviced?', ['Monday from 10 A.M. to 2 P.M.', 'Tuesday morning.', 'Every day before 10 A.M.', 'Monday from 2 P.M. to 6 P.M.'], 0, 'The servicing window is Monday, 10 A.M. to 2 P.M.'],
    ['What alternative is offered to guests?', ['They may use the pool.', 'They may borrow exercise equipment.', 'They may visit a nearby gym for free.', 'They may book a private class.'], 0, 'The notice suggests using the pool during the closure.'],
  ]],
  ['NORTHSIDE MARKET — Weekend notice\nThe bakery counter will open at 8 A.M. this Saturday, one hour earlier than usual. The change is being made for the neighborhood food festival. Preordered bread can be collected at the side entrance until 11 A.M.', [
    ['What is changing this Saturday?', ['The bakery counter’s opening time.', 'The market’s closing time.', 'The price of preordered bread.', 'The location of the food festival.'], 0, 'The bakery counter is opening earlier than usual.'],
    ['Why is the schedule different?', ['A neighborhood food festival is taking place.', 'The market is repairing its main entrance.', 'A new baker is joining the staff.', 'A delivery arrived later than expected.'], 0, 'The earlier opening is for the neighborhood festival.'],
    ['Where should customers collect preorder bread?', ['At the side entrance.', 'At the market office.', 'At the main bakery counter.', 'At the festival information tent.'], 0, 'The notice directs preorder collection to the side entrance.'],
  ]],
  ['CITY ARTS CENTER — Class confirmation\nYour watercolor class is confirmed for April 14 in Studio 5. Bring a set of brushes; paper and paints will be provided. If you cannot attend, please notify the front desk at least one day in advance so another participant can take your place.', [
    ['What has been confirmed?', ['A watercolor class.', 'A gallery opening.', 'A photography exhibit.', 'A children’s theater show.'], 0, 'The message confirms the watercolor class.'],
    ['What should participants bring?', ['A set of brushes.', 'Paper and paints.', 'An easel and canvas.', 'A printed registration form.'], 0, 'Participants need to bring brushes; other materials are supplied.'],
    ['What should someone do if unable to attend?', ['Notify the front desk a day ahead.', 'Transfer the registration online.', 'Contact the instructor after class.', 'Bring a substitute without notice.'], 0, 'The center asks for at least one day’s notice.'],
  ]],
  ['PINE & CO. — Internal memo\nThe quarterly inventory count will begin in the supply room at 8:30 A.M. on May 6. Team leads should bring their department lists. Staff who finish early can help label the new storage shelves; the operations coordinator will distribute labels at the start.', [
    ['What is scheduled for May 6?', ['A quarterly inventory count.', 'A supply room renovation.', 'A department leadership seminar.', 'A new product launch.'], 0, 'The memo schedules the quarterly inventory count.'],
    ['What should team leads bring?', ['Department lists.', 'Storage shelf labels.', 'Safety equipment.', 'A delivery receipt.'], 0, 'Team leads are asked to bring their department lists.'],
    ['Who will distribute the labels?', ['The operations coordinator.', 'The department team leads.', 'The facilities manager.', 'The inventory auditors.'], 0, 'The operations coordinator will distribute labels.'],
  ]],
  ['GREENWAY TRANSIT — Service update\nRoute 12 buses will use Elm Avenue instead of Market Street this Sunday because of a community race. The temporary route will serve the Library and Hill Park stops, but it will not stop at Central Square. Normal service resumes Monday morning.', [
    ['Why will Route 12 use a different street?', ['A community race is taking place.', 'Road repairs are scheduled on Elm Avenue.', 'A transit station is being relocated.', 'A bus was removed from service.'], 0, 'The route change is due to a community race.'],
    ['Which stop will not be served on Sunday?', ['Central Square.', 'The Library.', 'Hill Park.', 'Elm Avenue.'], 0, 'The update says buses will not stop at Central Square.'],
    ['When will normal service resume?', ['Monday morning.', 'Sunday evening.', 'Saturday afternoon.', 'The following Tuesday.'], 0, 'Normal service returns Monday morning.'],
  ]],
  ['BRIGHTON LIBRARY — Program flyer\nJoin travel writer Lena Ortiz for “Notes from the Coast” on Thursday, July 20, at 6:30 P.M. The free talk will be held in the community room. Seating is limited, and guests can reserve a place by calling the library desk.', [
    ['What is “Notes from the Coast”?', ['A talk by a travel writer.', 'A photography class.', 'A coastal cleanup event.', 'A library book sale.'], 0, 'The flyer describes a talk by travel writer Lena Ortiz.'],
    ['Where will the event be held?', ['In the community room.', 'At the library desk.', 'In the reading garden.', 'At a local bookstore.'], 0, 'The talk is in the community room.'],
    ['How can guests reserve a place?', ['By calling the library desk.', 'By purchasing a ticket online.', 'By emailing the speaker.', 'By arriving before noon.'], 0, 'Reservations are made by calling the library desk.'],
  ]],
  ['MORNING STAR CATERING — Order details\nOrder 4831 for the Westbrook team meeting includes two vegetarian lunch boxes and eight standard lunches. Delivery is scheduled for 11:45 A.M. on June 9. Please keep the loading entrance clear so the driver can unload the insulated containers quickly.', [
    ['How many lunches are vegetarian?', ['Two.', 'Eight.', 'Ten.', 'Six.'], 0, 'The order includes two vegetarian lunch boxes.'],
    ['When is delivery scheduled?', ['At 11:45 A.M. on June 9.', 'At noon on June 8.', 'At 11:45 A.M. on June 10.', 'At 8:30 A.M. on June 9.'], 0, 'The order details give June 9 at 11:45 A.M.'],
    ['Why should the loading entrance be kept clear?', ['So the driver can unload containers.', 'So employees can park nearby.', 'So the kitchen can receive supplies.', 'So a meeting can be held there.'], 0, 'The driver needs clear access to unload the food containers.'],
  ]],
  ['WILLOW PROPERTY GROUP — Rental listing\nA furnished one-bedroom apartment is available from August 1. The monthly rent includes water and internet, but electricity is billed separately. The building is a five-minute walk from the Green Line station. Applicants may schedule a viewing through the property website.', [
    ['When is the apartment available?', ['From August 1.', 'From July 1.', 'At the end of August.', 'On the first weekday in September.'], 0, 'The listing says the apartment is available from August 1.'],
    ['Which expense is not included in the rent?', ['Electricity.', 'Water.', 'Internet.', 'Building maintenance.'], 0, 'Electricity is billed separately.'],
    ['How can applicants schedule a viewing?', ['Through the property website.', 'By visiting the train station.', 'By contacting the current tenant.', 'At the building’s front desk.'], 0, 'The listing directs applicants to the property website.'],
  ]],
  ['EASTFIELD COLLEGE — Notice to students\nThe language lab will close at 5 P.M. on Wednesday for a software upgrade. Students who need to save recordings should do so before closing. The lab will reopen at its usual time on Thursday, and no reservations are required for Thursday morning.', [
    ['Why will the language lab close early?', ['For a software upgrade.', 'For a student examination.', 'For a staff training session.', 'For repairs to the building.'], 0, 'The early closure allows a software upgrade.'],
    ['What should students do before closing?', ['Save their recordings.', 'Return borrowed textbooks.', 'Reserve a Thursday session.', 'Install software at home.'], 0, 'Students are asked to save recordings before closing.'],
    ['What is true about Thursday morning?', ['Students do not need reservations.', 'The lab will open late.', 'Only instructors may use the lab.', 'The lab will remain closed.'], 0, 'The notice says no reservation is required Thursday morning.'],
  ]],
  ['SUNRIDGE CLINIC — Appointment reminder\nYou are scheduled to meet Dr. Hall on Tuesday, October 3, at 10:20 A.M. Please bring your current medication list and arrive fifteen minutes early to complete a brief intake form. If you need to reschedule, call the clinic before 5 P.M. Monday.', [
    ['When is the appointment?', ['Tuesday, October 3, at 10:20 A.M.', 'Monday, October 2, at 10:20 A.M.', 'Tuesday, October 3, at 10:05 A.M.', 'Wednesday, October 4, at 10:20 A.M.'], 0, 'The appointment time is stated in the reminder.'],
    ['What should the patient bring?', ['A current medication list.', 'A completed test result.', 'An insurance application.', 'A referral letter from Dr. Hall.'], 0, 'The reminder asks the patient to bring a medication list.'],
    ['By when should the clinic be called to reschedule?', ['Before 5 P.M. Monday.', 'Before 10 A.M. Tuesday.', 'By noon on Wednesday.', 'After the appointment time.'], 0, 'Rescheduling calls should be made before 5 P.M. Monday.'],
  ]],
  ['RIVERBANK MUSEUM — Volunteer email\nHello volunteers, thank you for helping with Saturday’s family program. Please meet at the information desk at 9:15 A.M. A short briefing will follow, and name tags will be available there. Those assigned to the outdoor activity should wear comfortable shoes.', [
    ['What are the volunteers helping with?', ['A family program.', 'A museum renovation.', 'A fundraising dinner.', 'A school field trip on Friday.'], 0, 'The email thanks them for helping with Saturday’s family program.'],
    ['Where should volunteers meet?', ['At the information desk.', 'At the outdoor activity area.', 'In the museum café.', 'At the main ticket entrance.'], 0, 'They are asked to meet at the information desk.'],
    ['What should some volunteers wear?', ['Comfortable shoes.', 'Formal clothing.', 'A museum uniform.', 'Rain boots provided by the museum.'], 0, 'Those assigned outdoors should wear comfortable shoes.'],
  ]],
  ['CRESCENT PRINTING — Customer message\nYour order of 250 event programs is ready for pickup. The copies are packed in three boxes at the front counter. Our shop closes at 6 P.M. today, but we can arrange delivery tomorrow for an additional fee if you call before 4 P.M.', [
    ['What is ready for pickup?', ['Event programs.', 'Business cards.', 'Three display signs.', 'A set of invoices.'], 0, 'The message says the event programs are ready.'],
    ['Where are the copies?', ['In three boxes at the front counter.', 'In the delivery van.', 'On a shelf in the back office.', 'At the event venue.'], 0, 'They are packed in three boxes at the front counter.'],
    ['What must the customer do for delivery tomorrow?', ['Call before 4 P.M. and pay an additional fee.', 'Collect the boxes before noon.', 'Email a revised order form.', 'Arrange pickup after the shop closes.'], 0, 'Delivery requires a call before 4 P.M. and costs extra.'],
  ]],
  ['HILLSIDE GARDEN CENTER — Seasonal guide\nHerb seedlings grow best in a sunny location with well-drained soil. Water them when the top layer of soil feels dry, rather than on a fixed daily schedule. The center’s free planting demonstration begins at 10 A.M. this Saturday.', [
    ['What growing condition is recommended?', ['A sunny spot with well-drained soil.', 'A shaded area with very wet soil.', 'A cool room without sunlight.', 'A daily dose of liquid fertilizer.'], 0, 'The guide recommends sun and well-drained soil.'],
    ['When should the seedlings be watered?', ['When the top soil feels dry.', 'At the same time every morning.', 'Only after the leaves change color.', 'Once each week regardless of conditions.'], 0, 'Watering depends on whether the top layer is dry.'],
    ['What begins at 10 A.M. on Saturday?', ['A free planting demonstration.', 'A seedling sale.', 'A garden design consultation.', 'A delivery service.'], 0, 'The center offers a free planting demonstration.'],
  ]],
  ['WESTERN COURIER — Delivery update\nWe attempted to deliver parcel 77104 at 2:10 P.M., but no one was available to sign for it. The parcel is now being held at the Oak Avenue depot. Please bring photo identification to collect it by Friday, or request another delivery online.', [
    ['Why was the parcel not delivered?', ['No one was available to sign for it.', 'The address was incomplete.', 'The parcel exceeded the weight limit.', 'The recipient requested a delay.'], 0, 'The courier could not obtain a signature.'],
    ['Where is the parcel now?', ['At the Oak Avenue depot.', 'At the sender’s office.', 'In the delivery vehicle.', 'At a nearby post office.'], 0, 'The parcel is being held at the Oak Avenue depot.'],
    ['What is required to collect the parcel?', ['Photo identification.', 'A printed invoice.', 'A delivery fee in cash.', 'A letter from the sender.'], 0, 'The recipient needs photo identification.'],
  ]],
  ['CAMPUS BOOKSTORE — Returns policy\nUnused course materials may be returned within fourteen days of purchase with a receipt. Digital access codes cannot be refunded once activated. Textbooks ordered for next term can be collected at the service counter beginning December 12.', [
    ['What is required to return unused course materials?', ['A receipt.', 'An instructor’s signature.', 'The original shipping box.', 'A student identification photo.'], 0, 'The policy requires a receipt.'],
    ['Which item cannot be refunded?', ['An activated digital access code.', 'An unused printed workbook.', 'A textbook ordered for next term.', 'A notebook with its receipt.'], 0, 'Activated access codes are not refundable.'],
    ['When can next-term textbooks be collected?', ['Beginning December 12.', 'Within fourteen days of purchase.', 'At the start of November.', 'Only after the term begins.'], 0, 'Collection begins on December 12.'],
  ]],
  ['MARINER’S INN — Conference package\nThe business conference package includes a meeting room, a projector, and morning coffee service. Lunch can be added for $18 per attendee. To reserve the package, event organizers should contact the hotel coordinator at least three weeks before the event.', [
    ['What is included in the package?', ['A meeting room, projector, and morning coffee.', 'Lunch and an evening reception.', 'A meeting room and hotel accommodation.', 'A projector and shuttle transportation.'], 0, 'These three items are listed as included.'],
    ['How much does lunch cost per attendee?', ['$18.', '$8.', '$13.', '$30.'], 0, 'The notice lists lunch at $18 per attendee.'],
    ['When should organizers contact the hotel?', ['At least three weeks before the event.', 'On the day of the conference.', 'Within three days after booking.', 'At least three months afterward.'], 0, 'The package must be reserved at least three weeks ahead.'],
  ]],
  ['MEADOWBROOK THEATER — Ticket email\nYour tickets for “The Glass Orchard” are attached. The performance begins at 7:30 P.M. on November 16, and the theater doors open thirty minutes earlier. Latecomers will be seated during the first intermission, so please allow extra time for parking.', [
    ['What is attached to the email?', ['Tickets for a theater performance.', 'A parking permit.', 'A cast interview.', 'A program from a previous show.'], 0, 'The email says the tickets are attached.'],
    ['When do the theater doors open?', ['At 7 P.M.', 'At 7:30 P.M.', 'At 6:30 P.M.', 'At 8 P.M.'], 0, 'Doors open thirty minutes before the 7:30 performance.'],
    ['What happens to latecomers?', ['They are seated during the first intermission.', 'They may enter through the stage door.', 'They receive replacement tickets.', 'They are seated before the performance begins.'], 0, 'Latecomers wait until the first intermission to be seated.'],
  ]],
  ['HARBORVIEW HOTEL — Guest services email\nThe hotel shuttle to the airport will leave from the main entrance at 6:15 A.M. on weekdays. Guests should reserve a seat with the front desk by 9 P.M. the evening before. The shuttle carries luggage, but oversized items must be arranged separately.', [
    ['Where does the airport shuttle depart?', ['From the main entrance.', 'From the parking garage.', 'From the airport terminal.', 'From the front desk.'], 0, 'The email says the shuttle leaves from the main entrance.'],
    ['When should a guest reserve a seat?', ['By 9 P.M. the evening before.', 'At 6:15 A.M. on the day of travel.', 'One week before departure.', 'After checking out.'], 0, 'Reservations are due by 9 P.M. the previous evening.'],
    ['What should guests do with oversized luggage?', ['Arrange it separately.', 'Leave it at the front desk.', 'Pay the driver upon arrival.', 'Bring it to the airport the day before.'], 0, 'Oversized items require separate arrangements.'],
  ]],
];

const listeningQuestions: ToeicTestQuestion[] = [
  ...part1.map((entry, index) => makeQuestion(1, 'Listening', index, entry, {
    stimulus: [
      'Original scene: A bookstore clerk places newly arrived novels upright on a waist-high shelf.',
      'Original scene: A traveler studies a digital departure board beside the station platform.',
      'Original scene: A gardener waters a row of potted herbs outside a greenhouse.',
      'Original scene: A presenter points to a chart while coworkers watch from a conference table.',
      'Original scene: A cyclist threads a lock through a bicycle frame and a rack.',
      'Original scene: A shop assistant folds shirts and stacks them on a display counter.',
    ][index],
  })),
  ...part2.map((entry, index) => makeQuestion(2, 'Listening', index, entry, {
    audioScript: [
      'Woman: Where should I leave the signed contract?',
      'Man: When does the afternoon workshop begin?',
      'Woman: Who is leading the site tour?',
      'Man: Why was the shipment delayed?',
      'Woman: How can I reserve a meeting room?',
      'Man: Which printer is available for color copies?',
      'Woman: Would you prefer the train or a rental car?',
      'Man: Could you send me the revised agenda?',
      'Woman: How many applicants will be interviewed today?',
      'Man: Is the cafeteria open during the renovation?',
      'Woman: What did the auditor ask us to provide?',
      'Man: Where can visitors pick up their badges?',
      'Woman: Why don’t we move the call to Friday?',
      'Man: Which route avoids the road construction?',
      'Woman: Who approved the updated design?',
      'Man: When will the replacement monitor arrive?',
      'Woman: Could the presentation be shortened to ten minutes?',
      'Man: How often is the equipment inspected?',
      'Woman: What time should we meet the client at the station?',
      'Man: Did you receive the updated price list?',
      'Woman: Why is the loading entrance closed?',
      'Man: Which candidate has experience with translation software?',
      'Woman: Would you like the report as a spreadsheet or a PDF?',
      'Man: Where did you put the spare access cards?',
      'Woman: How soon can the technician check the heating system?',
    ][index],
  })),
  ...part3Groups.flatMap(([audioScript, entries], groupIndex) =>
    entries.map((entry, questionIndex) => makeQuestion(3, 'Listening', groupIndex * 3 + questionIndex, entry, { audioScript })),
  ),
  ...part4Groups.flatMap(([audioScript, entries], groupIndex) =>
    entries.map((entry, questionIndex) => makeQuestion(4, 'Listening', groupIndex * 3 + questionIndex, entry, { audioScript })),
  ),
];

const readingQuestions: ToeicTestQuestion[] = [
  ...part5.map((entry, index) => makeQuestion(5, 'Reading', index, entry)),
  ...part6Groups.flatMap(([stimulus, entries], groupIndex) =>
    entries.map((entry, questionIndex) => makeQuestion(6, 'Reading', groupIndex * 4 + questionIndex, entry, { stimulus })),
  ),
  ...part7Groups.flatMap(([stimulus, entries], groupIndex) =>
    entries.map((entry, questionIndex) => makeQuestion(7, 'Reading', groupIndex * 3 + questionIndex, entry, { stimulus })),
  ),
];

export const toeicListeningReadingTest: ToeicTestQuestion[] = [
  ...listeningQuestions,
  ...readingQuestions,
];

export interface ToeicSpeakingTask {
  id: string;
  part: number;
  prompt: string;
  instructions?: string;
}

export interface ToeicWritingTask {
  id: string;
  part: number;
  prompt: string;
  instructions?: string;
}

export const toeicSpeakingTasks: ToeicSpeakingTask[] = [
  { id: 'speaking-01', part: 1, prompt: 'Read aloud: The library will close at 5 P.M. on Friday for scheduled maintenance. It will reopen at 9 A.M. on Saturday.', instructions: 'Read the text clearly with natural phrasing and pronunciation.' },
  { id: 'speaking-02', part: 1, prompt: 'Read aloud: The community market opens at 8 A.M. this Saturday. Local vendors will offer fresh produce, baked goods, and handmade gifts.', instructions: 'Read the text clearly with natural phrasing and pronunciation.' },
  { id: 'speaking-03', part: 2, prompt: 'Describe this scene: Coworkers are preparing a display in a bright shop. One person arranges products while another checks a printed list.', instructions: 'Describe the people, actions, and relevant surroundings.' },
  { id: 'speaking-04', part: 3, prompt: 'Respond to: What do you usually do to prepare for a busy workday?' },
  { id: 'speaking-05', part: 3, prompt: 'Respond to: How often do you use public transportation, and why?' },
  { id: 'speaking-06', part: 3, prompt: 'Respond to: Which type of local event would you recommend to a visitor?' },
  { id: 'speaking-07', part: 4, prompt: 'Use this event schedule: First garden tour — Saturday, 9:30 A.M.; afternoon talks — Friday at 1 P.M. and 3 P.M.; weekend pass — $24. What time does the first tour begin?' },
  { id: 'speaking-08', part: 4, prompt: 'Use this event schedule: First garden tour — Saturday, 9:30 A.M.; afternoon talks — Friday at 1 P.M. and 3 P.M.; weekend pass — $24. Which sessions are offered on Friday afternoon?' },
  { id: 'speaking-09', part: 4, prompt: 'Use this event schedule: First garden tour — Saturday, 9:30 A.M.; afternoon talks — Friday at 1 P.M. and 3 P.M.; weekend pass — $24. How much does the weekend pass cost?' },
  { id: 'speaking-10', part: 5, prompt: 'Propose a solution to a colleague who cannot access a shared presentation shortly before a client meeting.' },
  { id: 'speaking-11', part: 6, prompt: 'Give your opinion on whether companies should offer employees flexible start times.', instructions: 'State your opinion and support it with reasons or examples.' },
];

export const toeicWritingTasks: ToeicWritingTask[] = [
  { id: 'writing-01', part: 1, prompt: 'Write one sentence about this scene: A visitor is speaking with a museum guide beside a display case.' },
  { id: 'writing-02', part: 1, prompt: 'Write one sentence about this scene: A delivery worker is placing a parcel beside a reception desk.' },
  { id: 'writing-03', part: 1, prompt: 'Write one sentence about this scene: Two colleagues are reviewing a chart on a tablet.' },
  { id: 'writing-04', part: 1, prompt: 'Write one sentence about this scene: A gardener is trimming a hedge beside a path.' },
  { id: 'writing-05', part: 1, prompt: 'Write one sentence about this scene: A passenger is checking a route map at a bus stop.' },
  { id: 'writing-06', part: 2, prompt: 'Reply to a customer asking whether a desk lamp is available in another color and how quickly it can be delivered.', instructions: 'Address both questions and use an appropriate business tone.' },
  { id: 'writing-07', part: 2, prompt: 'Reply to a coworker asking to exchange a scheduled shift and requesting details about the team meeting.', instructions: 'Respond to both requests and make the next steps clear.' },
  { id: 'writing-08', part: 3, prompt: 'Write an opinion essay on whether a city should invest more in neighborhood parks or in downtown parking.', instructions: 'Support your position with reasons and relevant examples.' },
];
