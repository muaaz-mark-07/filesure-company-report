# ChatGPT: understanding the assignment

Share link given for this chat: https://chatgpt.com/share/6b39203a-ee18-83e8-b0f9-f9488a15ca8b

This file is not a direct export. The share link did not load, so a script made it from text the student copied out of the chat. It could not be compared with the original.

- No wording was changed. Headings, tables and the “said” labels were added, because copying removed them.
- Left out: seven captions of web pictures shown in the reply, and ChatGPT's closing notice that the chat was full.

---

**You said:**

A company’s story  
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.  
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.  
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.  
There is one task. It takes about 3 hours. Send everything from the Send your work tab by Saturday, 2 January at 11:59 pm India time.  
The task: tell a company’s story  
Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:  
Show what happened to the company, year by year  
Show how revenue and profit changed  
Find the problems hidden in the data, and tell the reader how you handled them  
Make it work as well on a phone as on a laptop  
Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).  
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:  
How clear and pleasant it is to use, the first time, with no instructions  
Layout, typography, spacing and colour  
How it looks and works on a phone as well as on a laptop  
What it shows when the input is empty, wrong, or very long  
What to send  
Live link to the page. It must open for anyone, without signing in.  
Code repository. A public GitHub link, with all your code pushed.  
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.  
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.  
Without the AI chats and the video, the project is not reviewed.  
explain what is the problem statement given in the assignment .  
Give a simple and easy summary about this project  
what is the main motive to build and solve the problem.  
what are the main problems that needs to addressed

---

**ChatGPT said:**

## 1. What is the problem statement?

The assignment is asking you to build a company financial storytelling web application.

Imagine a business owner visits FileSure and wants to understand how their company has performed over the last few years.

Currently, company information is available in the form of MCA filings, financial statements, and other official documents. However, these documents contain raw information that can be difficult for an ordinary business owner to understand quickly.

For example, a company might have the following financial information:

| Financial year | Revenue | Profit |
| --- | --- | --- |
| 2021–22 | ₹10 lakh | ₹2 lakh |
| 2022–23 | ₹15 lakh | ₹3 lakh |
| 2023–24 | ₹12 lakh | -₹1 lakh |
| 2024–25 | ₹20 lakh | ₹4 lakh |

A business owner looking at these numbers might have several questions:

Is my company growing?

Is revenue increasing or decreasing?

Why did the company experience a loss?

Which year performed the best?

Are there any unusual financial changes?

What important events happened during these years?

Your task is to build a website that answers these questions automatically using the company's filing data.

Instead of showing complicated raw data, your application should explain the company's journey in simple language, using timelines, financial charts, important events, and meaningful insights.

## 2. Simple and easy summary of the project

Project: FileSure – A Company's Story

Your application takes a company's historical filing data in JSON format and converts it into an understandable visual business report.

1. Input – Raw company filings

Read company information, financial statements, directors, filings and other available records from the provided JSON.

2. Processing – Data analysis

Extract, clean, validate, organize and compare information across financial years. Identify unusual values and inconsistencies.

3. Output – Company's story

Display financial trends, yearly events, company growth, losses and important observations in a user-friendly dashboard.

In simple terms:

Raw company data → Data processing → Financial analysis → Business insights → Visual company story

The final website should allow someone to understand a company's financial journey in approximately one minute without needing to read complicated financial documents.

## 3. What is the main motive behind building this project?

The main motive is to convert complicated company filing information into meaningful, understandable and actionable business insights.

There are three important objectives.

### A. Make company information easy to understand

Raw MCA filing information is often difficult for non-technical users.

Your application should simplify that information using:

Easy-to-understand descriptions.

Financial charts and graphs.

Year-by-year timelines.

Important company milestones.

Clear financial summaries.

### B. Help users understand the company's financial health

The application should help users identify:

Whether the company is growing or declining.

Whether revenue and profitability are improving.

Whether the company is experiencing financial difficulties.

Significant changes in financial performance.

Unusual or suspicious-looking financial figures.

### C. Build trust through transparent data processing

Financial information must be handled carefully.

If the source data contains missing values, incorrect figures or inconsistencies, your application should not silently generate misleading insights.

It should clearly explain:

What information is missing.

What inconsistencies were identified.

How those problems were handled.

Whether the displayed information is estimated, unavailable or verified.

This is particularly important because the target users include CAs, lawyers and business owners.

## 4. What are the main problems that need to be addressed?

These are the major problems your application must solve.

### Problem 1: Understanding complicated raw data

The problem

Financial filings contain structured but complicated information. Users cannot easily understand the company's journey by looking at raw JSON or financial tables.

Your solution:

Convert raw data into readable information.

Display important financial metrics.

Organize company events year by year.

Highlight the most important changes.

### Problem 2: Identifying financial growth and decline

The problem

Users cannot easily identify financial trends by comparing multiple years of financial statements manually.

Your solution:

Display revenue trends.

Display profit and loss trends.

Compare financial years.

Calculate year-over-year growth where valid.

Highlight significant increases and decreases.

### Problem 3: Detecting hidden data problems

The problem

Real-world filing data may contain missing, inconsistent, duplicated or unusual information.

Your solution:

Identify and handle cases such as:

| Data problem | Expected handling |
| --- | --- |
| Missing revenue | Show unavailable instead of assuming zero. |
| Missing profit | Do not generate misleading profit insights. |
| Duplicate filings | Identify duplicates and avoid double counting. |
| Incorrect data types | Validate and handle invalid values. |
| Negative revenue/profit | Preserve valid negative values and explain their meaning. |
| Missing financial years | Show gaps in the timeline. |
| Inconsistent financial values | Flag discrepancies instead of silently modifying figures. |
| Extremely large values | Handle formatting and calculations safely. |

Important: You should not simply hide problematic data. The assignment specifically asks you to identify problems and tell the reader how you handled them.

### Problem 4: Explaining company events year by year

The problem

A list of annual company filings does not communicate the company's overall journey.

Your solution:

Build a chronological timeline that explains:

What happened during each financial year.

Important changes in company information.

Financial improvements or declines.

Important filing-related events.

Significant changes in directors or other company details, if available in the data.

The user should be able to understand the company's history without manually opening every filing.

### Problem 5: Making financial information understandable

The problem

Showing numbers alone does not explain what those numbers mean.

For example:

Revenue increased from ₹10 lakh to ₹20 lakh.

A user should not have to calculate or interpret this manually.

Your solution:

Provide meaningful explanations, such as:

"Revenue doubled compared to the previous financial year, indicating significant business growth."

Similarly:

"Despite increasing revenue, the company reported a loss. This indicates that expenses may have increased faster than income."

Only generate explanations supported by the available data.

### Problem 6: Providing a good mobile and desktop experience

Desktop experience

Charts, financial summaries, timelines and detailed information should be comfortably visible.

Mobile experience

Readable text, responsive charts, accessible navigation and properly arranged content.

The problem

A dashboard that looks good on a laptop may become difficult to use on a smartphone.

Your solution:

Responsive layouts.

Mobile-friendly charts.

Proper font sizes and spacing.

No unnecessary horizontal scrolling.

Easy navigation and readable financial information.

### Problem 7: Handling unexpected input and failures

The problem

Your application should not break when the input is empty, invalid, incomplete or unusually large.

Your solution:

Handle:

Empty JSON files.

Invalid JSON structures.

Missing company information.

Missing financial records.

Very large datasets.

Unexpected data formats.

Failed data loading.

Years with incomplete information.

Display understandable error messages and useful empty states instead of blank screens or application crashes.

## 5. What should the final application actually deliver?

Think of the final website as a business intelligence dashboard with five important sections.

### 01 · Overview

Company summary

Company name and identification details.

Incorporation information, if available.

Overall company performance.

Key financial metrics.

### 02 · Financial performance

Revenue and profit analysis

Revenue trends.

Profit and loss trends.

Year-over-year comparisons.

Financial performance charts.

### 03 · Company timeline

Year-by-year company story

Important annual events.

Filing history.

Changes in company information.

Significant milestones.

### 04 · Data quality and insights

Problems and observations

Missing information.

Inconsistent values.

Duplicate records.

Financial anomalies.

Explanation of how each issue was handled.

### 05 · Responsive experience

Professional interface

Desktop and mobile support.

Clear visual hierarchy.

Readable charts and tables.

Loading, empty and error states.

## 6. What is FileSure actually testing through this assignment?

This is an important part of understanding the assignment.

They are not simply testing whether you can create a React website or display a few charts.

They explicitly mention five assessment areas:

| Assessment area | Marks | What they want to evaluate |
| --- | --- | --- |
| AI steering | 35 | How effectively you prompt, guide, validate and use AI tools. |
| System architecture | 20 | How you structure data processing, application logic and components. |
| Functionality | 20 | Whether the application works correctly, including edge cases. |
| Presentation | 15 | How clearly you explain and demonstrate the project. |
| Design | 10 | Visual quality, usability and responsiveness. |
| Total | 100 | |

The biggest takeaway is that AI steering carries the highest weight (35%).

They want to see that you can:

Give AI clear and structured development instructions.

Break a complex task into smaller development steps.

Identify weaknesses in AI-generated code.

Verify whether the generated implementation is correct.

Improve the architecture and user experience.

Understand and explain the final implementation yourself.

## 7. The main idea you should remember

Imagine a CA opens your website to understand a company.

Instead of spending 20 minutes reading financial documents and comparing spreadsheets, they should be able to open your application and understand:

What happened? — Company history and important events.

How did the company perform? — Revenue and profit trends.

What went wrong? — Financial declines and unusual changes.

Can I trust the information? — Data quality issues and transparent handling.

What does it mean? — Simple explanations of the company's financial journey.

### The ultimate objective

Data → Story → Understanding

Your responsibility is not just to display company filings. It is to transform complicated historical company records into a clear, accurate, trustworthy and visually engaging business story that anyone can understand in one minute.

My recommendation: While developing FileSure, prioritize three things above everything else: accurate financial data processing, meaningful company insights, and a professional user experience. A beautiful dashboard with incorrect financial calculations will not solve the actual problem.
