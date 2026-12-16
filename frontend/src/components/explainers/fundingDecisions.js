// Who decides, and with what money: one ladder of deciding bodies for each service on the funding page.
// Every statement comes from an official page or from an Act on legislation.gov.uk that the page lists as a source (read in December 2026). Where a point is the page's own plain-English summary of several of those, it stays close to the wording of the source.
// Fields: name, level (a short line about where it sits), who (who runs it), decides (what it decides), money (the money it controls), why (what guides its choices), how (how it reaches a decision), checks (who checks it).
export const DECISIONS = {
  nhs: [
    {
      name: "NHS England", level: "National: shares the money out",
      decides: "How much each integrated care board gets to plan and pay for care in its area.",
      money: "Shares out the health money the Treasury has set, using a formula.",
      how: "A formula based on how many patients are registered and how much care they are likely to need sets each board's target.",
      checks: "It appoints each board's chair, with the Secretary of State's approval, and approves each board's constitution. The chair answers to NHS England's regional director.",
    },
    {
      name: "Integrated care board", level: "Local: plans and pays for care",
      who: "A board with an independent chair (appointed by NHS England), a chief executive (appointed by the chair), at least two non-executive members, executives including the finance, nursing and medical leads, and members nominated by local NHS trusts, GP practices and councils.",
      decides: "Which health services the area needs, and who provides them. It agrees a joint five-year plan with local providers, awards the contracts and makes the payments.",
      money: "It manages the NHS budget for its area and receives it in three streams: core services, specialised services and primary medical care (GP services).",
      why: "To tackle gaps in health outcomes, experience and access, and to join up care around what local people need.",
      how: "The board decides together. Members from trusts, GPs and councils sit as equal members of the board, not as delegates for their own organisation.",
      checks: "An audit committee gives an independent view of whether it is meeting its legal duties and arranges internal and external audit.",
    },
    {
      name: "Integrated care partnership", level: "Local: sets the long-term strategy",
      who: "A joint committee of the board and the area's upper-tier councils. It can also include social care providers, community and voluntary groups and others.",
      decides: "The area's long-term strategy to improve health, social care and wellbeing.",
      money: "It does not hold the budget. The board's five-year plan has to say how the NHS will contribute to the partnership's strategy.",
      how: "NHS organisations and councils decide together what services are needed, with local people and partners involved.",
      checks: "Councils must have regard to the strategy when they plan and make decisions.",
    },
    {
      name: "Hospitals, GP practices and clinics", level: "Front line: provide the care",
      decides: "How to deliver the care the board has arranged with them.",
      money: "Paid by the board under one of four payment mechanisms in the NHS payment scheme. Providers whose expected annual activity is £1.5 million or less are normally paid a single fixed value.",
      how: "Contracts are awarded and held, and payments made, by the board.",
    },
  ],
  schools: [
    {
      name: "Department for Education", level: "National: sets the rules and the formula",
      who: "The Secretary of State for Education.",
      decides: "How much each school would get from the national funding formula, and the rules trusts must follow.",
      money: "£50.9 billion goes through the national funding formula in 2026-27.",
      how: "Pupil numbers and need are added up for every mainstream school. Following the academy trust handbook is a condition of each trust's funding agreement with the Secretary of State.",
      checks: "Each trust's accounting officer signs a statement on regularity, propriety and compliance every year and sends it, with the audited accounts, to the Department.",
    },
    {
      name: "Local council", level: "Local: receives the grant and sets a local formula",
      decides: "How the money for the schools it looks after is split between them, inside national rules.",
      money: "The grant arrives in blocks (schools, central services and high needs) and in 13 instalments over the year. Academies are paid directly: their share is taken from the council's grant.",
      how: "The council sets a local formula inside national rules. Council-run schools and academies both get their money through it.",
    },
    {
      name: "Academy trust board", level: "School group: runs the money",
      who: "Trustees, who are the trust's company directors and charity trustees. The board appoints, in writing, a senior executive leader and a named accounting officer. The trust's members can appoint and remove trustees.",
      decides: "The trust's budget. The board approves a balanced budget and a written scheme of delegation of financial powers.",
      money: "The money comes to the trust as the legal entity, even when it is worked out school by school.",
      how: "The board cannot hand off overall responsibility for the trust's funds. It can delegate powers, in writing, with strong internal controls.",
      checks: "Trustees must make sure public money is used properly and gives value for money. The accounting officer personally assures the board that the trust follows its funding agreement.",
    },
  ],
  councils: [
    {
      name: "The government", level: "National: sets the settlement and the limits",
      decides: "How much each council can count on, and how far it may raise council tax without a local vote.",
      money: "A three-year settlement for 2026-27 to 2028-29 adds up council tax, business rates and grants into each council's core spending power.",
      how: "The government says the settlement rises by 2.6% a year in real terms on average. Without a local referendum, a council can raise bills by up to 3% a year, plus 2% more for adult social care.",
    },
    {
      name: "The council", level: "Local: sets the budget and the council tax",
      who: "The council's elected councillors, with its officers advising them.",
      decides: "What the council plans to spend, what it keeps back in reserves, and so how much it needs from council tax.",
      money: "By law the council adds up its planned spending, contingencies and reserves, takes off the income it expects, and the difference is its council tax requirement for the year.",
      how: "It must have regard to its chief finance officer's report when it makes those decisions.",
    },
    {
      name: "Chief finance officer", level: "Local: the officer who checks the sums",
      who: "Every council must make sure one of its officers is responsible for running its financial affairs.",
      decides: "Whether the budget can be trusted. The officer must report on how reliable the estimates are and whether the reserves are enough.",
      money: "Holds no money of their own. They advise on the council's.",
      checks: "If spending is unlawful, or likely to be more than the council has to pay for it, the officer must make a formal report and send a copy to the council's external auditor.",
    },
  ],
  police: [
    {
      name: "Home Office", level: "National: sets the grant and the national priorities",
      who: "The Home Secretary.",
      decides: "How much grant forces get, and the strategic policing requirement that commissioners must have regard to.",
      money: "Up to £18.4 billion for police forces in England and Wales in 2026-27, of which £432 million of the rise is extra grant.",
    },
    {
      name: "Police and crime commissioner", level: "Local: sets the plan and the budget",
      who: "An elected commissioner, one for each police area. The government has announced that the commissioner model will end.",
      decides: "The police and crime plan, the force's budget and the police part of council tax. The commissioner also appoints the chief constable, and can suspend them or call on them to resign or retire.",
      money: "Money comes from a government grant plus the police part of council tax, which the commissioner decides.",
      how: "Before issuing a plan, the commissioner must consult the chief constable and send the draft to the police and crime panel.",
      checks: "The panel looks at the draft plan. The commissioner must have regard to the panel's report, and publish a response to it.",
    },
    {
      name: "Chief constable", level: "Force: runs policing",
      who: "Appointed by the commissioner.",
      decides: "How the force and its officers and staff carry out their work.",
      money: "Runs the force within the budget the commissioner sets.",
      checks: "The commissioner must hold the chief constable to account for how they use their functions, including whether the force gives value for money.",
    },
  ],
  roads: [
    {
      name: "Department for Transport", level: "National: sets the strategy and the money",
      who: "Government ministers.",
      decides: "The Road Investment Strategy: what National Highways must achieve over five years. The law requires the strategy.",
      money: "£27 billion over April 2026 to March 2031.",
      how: "The strategy's performance specification sets the outcomes the government is buying, and defines the targets and commitments National Highways must meet.",
    },
    {
      name: "National Highways", level: "National: builds and looks after the roads",
      decides: "How to deliver what the strategy asks for. It plans to meet the requirements set by the Department through the strategy and its licence.",
      money: "Its core funding is set through the strategy, normally in five-year cycles. It entered its third period in April 2026.",
      how: "It publishes a Strategic Business Plan and a Delivery Plan.",
    },
    {
      name: "What the money buys", level: "On the road: the programmes",
      decides: "Which projects and programmes the money goes to.",
      money: "Major renewals, enhancements, national programmes and funds.",
    },
  ],
  defence: [
    {
      name: "Secretary of State and the Defence Board", level: "Top: strategic leadership",
      who: "The Secretary of State chairs the Defence Board, which is the department's principal board. The Defence Council also brings in other ministers, the Permanent Secretary, the Chief of the Defence Staff and senior service officers.",
      decides: "The top-level direction of Defence. The Secretary of State can administer and command the armed forces through the Service Boards.",
      money: "Defence's budget is £68.3 billion in 2026-27, rising to £79.1 billion in 2029-30.",
    },
    {
      name: "Permanent Secretary", level: "Department: runs the day-to-day business",
      who: "The most senior civil servant in the Ministry. They chair the Executive Committee, the Ministry's principal executive decision-making forum.",
      decides: "How the department carries out the Secretary of State's decisions.",
      money: "The Permanent Secretary is the Ministry's Accounting Officer, the person formally in charge of how its money is used.",
    },
    {
      name: "Four parts of Defence", level: "Where the money is organised",
      decides: "Defence works as one enterprise with four parts: the Department of State, the Military Strategic Headquarters, National Armaments and the Defence Nuclear Enterprise.",
      money: "The Defence Investment Plan names £64 billion for the nuclear deterrent, £11 billion for munitions and weapons and £5 billion for drones and autonomous systems, among others.",
    },
  ],
  devolved: [
    {
      name: "UK Government and Treasury", level: "UK: sets the block grant",
      decides: "The block grant, which changes when the UK government's spending on matching services changes (the Barnett formula).",
      money: "Keeps responsibility for UK fiscal and macroeconomic policy. The Treasury can make financial decisions itself when a devolved government is not operating.",
    },
    {
      name: "Scottish Government, Welsh Government and Northern Ireland Executive", level: "Nation: decide how to spend",
      decides: "How to manage and invest the money they have, in the areas they are responsible for.",
      money: "The block grant plus money they raise themselves, such as Scottish and Welsh rates of income tax.",
      how: "Within the money they are given, they decide their own programmes.",
      checks: "Each is accountable to its own Parliament or Assembly: the Scottish Parliament, the Senedd and the Northern Ireland Assembly.",
    },
  ],
  pensions: [
    {
      name: "Secretary of State for Work and Pensions", level: "Government: decides the rise",
      decides: "Each year, whether and by how much benefits and the State Pension rise. In April 2026 the State Pension rose 4.8% under the Triple Lock.",
      how: "Sets the rises in a draft Social Security Benefits Up-rating Order, using the review powers in the Social Security Administration Act 1992.",
    },
    {
      name: "Government Actuary", level: "Independent: checks the cost",
      decides: "Nothing about the rise itself. The Government Actuary reports on what the draft order would do to the National Insurance Fund.",
      checks: "The report is presented to Parliament along with the order.",
    },
    {
      name: "Parliament", level: "Approves the order",
      decides: "Whether the draft order goes ahead. The Lords debated the 2026 order on 10 February 2026.",
    },
    {
      name: "National Insurance Fund", level: "The pot the pensions are paid from",
      money: "Filled by National Insurance contributions and used to pay benefits, including the State Pension, as the money comes in.",
      how: "The Treasury can pay a grant into the Fund if its balance is projected to fall below one sixth of a year's benefit spending. The last grant was in 2015-16 and none is expected to be needed before 2030.",
    },
  ],
  justice: [
    {
      name: "Ministry of Justice", level: "National: shares the budget out",
      who: "The Lord Chancellor, who is also the Secretary of State for Justice, leads it. The Permanent Secretary is its principal accounting officer.",
      decides: "How its budget is shared between the courts, prisons, probation, legal aid and its other bodies.",
      money: "Total funding of £15.6 billion in 2028-29, up from £13.9 billion in 2025-26.",
      why: "The Departmental Board, chaired by the Secretary of State, is responsible for setting strategic direction.",
      how: "The Executive Committee prioritises and allocates financial and other resources. The Investment Committee has delegated powers to make investment decisions and oversees the gated release of funds.",
    },
    {
      name: "HM Courts and Tribunals Service", level: "Runs the courts",
      who: "A chief executive and a board.",
      decides: "How the criminal, civil and family courts in England and Wales are administered, with around 18,500 staff.",
      why: "The board ensures the agency delivers the aims and objectives set by the Lord Chancellor, the Lady Chief Justice and the Senior President of Tribunals.",
      how: "A framework document sets out the partnership between them in relation to its governance, finance and operation.",
    },
    {
      name: "HM Prison and Probation Service", level: "Runs prisons and probation",
      who: "Made up of HM Prison Service, the Probation Service, the Youth Custody Service and a headquarters.",
      decides: "How sentences given by the courts are carried out, in custody and in the community. It also contract-manages private prisons and services such as prisoner escorts and electronic tagging.",
      money: "Part of £7 billion between 2024-25 and 2029-30 for 14,000 new prison places by 2031, and up to £700 million more a year for probation by 2028-29.",
    },
    {
      name: "Legal Aid Agency", level: "Pays for legal aid",
      who: "A chief executive and around 1,250 staff.",
      decides: "It administers the legal aid scheme in England and Wales. It funds the Civil Legal Advice service and runs the Public Defender Service.",
    },
  ],
  housing: [
    {
      name: "The housing department", level: "National: sets the plan and the money",
      who: "The Ministry of Housing, Communities and Local Government.",
      decides: "The plan to deliver the commitment to build 1.5 million homes in England.",
      money: "£14.0 billion in 2026-27, then £13.5 billion a year to 2028-29, for housing and local government together. It also has £39 billion over ten years for a successor to the Affordable Homes Programme.",
      how: "The Spending Review set the money. A policy statement on rents for social housing, published on 1 April 2026, sets how rents may rise and is to stay in effect for at least ten years.",
    },
    {
      name: "Homes England and the Greater London Authority", level: "Pay out the programme",
      who: "Homes England is the government's housing and regeneration agency. The Greater London Authority covers London.",
      decides: "Manage the money for new homes. Providers must comply with their agreements with Homes England or the Greater London Authority.",
      money: "Homes England manages £4.8 billion of financial transactions (loans and investments) from 2026-27 to 2029-30. The Greater London Authority's integrated settlement is expanded from 2026-27.",
    },
    {
      name: "Councils and housing associations", level: "Local: own homes and set rents",
      who: "The landlord: a council for its own homes, or a housing association.",
      decides: "Each tenant's rent, within the national policy. For 2026-27 rents may rise by up to inflation plus one percentage point, and a provider may set a rent up to 5% above the formula rent (10% for supported housing).",
      money: "A council's main income is rents and service charges, kept in a ring-fenced Housing Revenue Account. Since 29 October 2018 it can borrow against its expected rental income.",
      how: "A council cannot budget for a deficit on the account and has no general discretion to breach the ring-fence.",
    },
    {
      name: "Department for Work and Pensions", level: "Helps pay the rent",
      decides: "How much Housing Benefit someone gets. Local Housing Allowance rates are used to calculate it.",
      why: "The rates are based on private rent levels, by area and number of bedrooms.",
    },
  ],
  universities: [
    {
      name: "Department for Education", level: "National: sets priorities and the teaching budget",
      decides: "The teaching funding budget, and the strategic priorities the Office for Students is guided by.",
      money: "It sends the Office for Students a guidance letter each year. It also makes an annual contribution of £48 million to the Higher Education Innovation Fund, which the Office for Students administers.",
    },
    {
      name: "Office for Students", level: "Regulates and shares the teaching grants",
      who: "The regulator for higher education in England, a non-departmental public body.",
      decides: "How the teaching grants are shared between more than 340 providers in England. The grants do not meet the entire teaching costs of a course. They support high-cost areas, such as medicine, and government priorities.",
      how: "Most funding is worked out by formula.",
      checks: "It is accountable to Parliament, and receives guidance on strategic priorities from the Department for Education.",
    },
    {
      name: "Universities and colleges", level: "Set the fee and teach",
      decides: "The tuition fee. A Tuition Fee Loan of up to £9,790 for 2026 to 2027 (£9,535 for 2025 to 2026) is paid directly to the university or college.",
    },
    {
      name: "Students and graduates", level: "Borrow, then repay",
      decides: "Whether to take the loan. Repayment starts only above a threshold.",
      money: "Graduates repay 9% of income over the threshold on Plans 1, 2, 4 and 5. For loans for courses from 1 January 2027 the threshold is £25,000 and loans are written off 40 years after the April the first repayment is due.",
    },
    {
      name: "UK Research and Innovation", level: "Pays for research",
      who: "A non-departmental public body.",
      decides: "Funds research through seven research councils, Research England and Innovate UK. The Office for Students does not provide annual research funding.",
    },
  ],
  aid: [
    {
      name: "Parliament", level: "National: sets the target in law",
      decides: "The International Development (Official Development Assistance Target) Act 2015 puts a duty on the Secretary of State to ensure that the UK meets a target of 0.7% of gross national income, each calendar year.",
      how: "If the target is not met, the Secretary of State must lay a statement before Parliament.",
      checks: "The Act also provides for independent evaluation of aid.",
    },
    {
      name: "The government and the Treasury", level: "National: sets the level",
      decides: "How much to spend as a share of national income. In February 2025 the government decided to reduce aid to 0.3% by 2027 to fund an increase in defence spending, and has said it will return to 0.7% when fiscal circumstances allow.",
      money: "UK aid was £13.1 billion in 2025, 0.44% of national income, down from 0.50% in 2024.",
    },
    {
      name: "The Foreign Office and other departments", level: "Spend it",
      decides: "Which countries, projects and organisations get the money.",
      money: "The Foreign, Commonwealth and Development Office spent £9,050 million (69.1%) in 2025. Other departments and bodies spent £4,045 million (30.9%). £10.5 billion was bilateral and £2.6 billion was core funding to multilateral organisations.",
    },
    {
      name: "Independent Commission for Aid Impact", level: "Checks the results",
      who: "It operates independently of government.",
      decides: "It scrutinises the impact and value for money of all UK aid, whichever department spends it, including the Home Office. It does not cover aid spent by the devolved Scottish and Welsh governments.",
      checks: "It reports to Parliament through the House of Commons International Development Committee.",
    },
  ],
};
