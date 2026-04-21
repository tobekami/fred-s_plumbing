Provide your coding agent with the Freds Plumbing.html file alongside the following exact prompt.

Copy and paste this to your agent:

I am building a Next.js (App Router) application for a local business called "Fred's Plumbing". Attached is a bundled HTML file containing the complete design, layout, styling, and Vanilla JS logic (including scroll reveal animations, a review carousel, and a mock chatbot). The app isn't responsive and that's a big problem.

Your task is to unpack and deconstruct this single-file HTML and convert it into a production-grade responsive Next.js application.

Execution Rules:

Strict Modularity: Break the monolithic HTML into logical, isolated, and reusable React components (e.g., <NavBar />, <Hero />, <ServicesGrid />, <Reviews />, <ContactForm />, <Chatbot />). Do not dump everything into a single page.tsx.

Styling & Assets: Translate the embedded CSS variables and vanilla CSS into Tailwind CSS utility classes. Configure tailwind.config.ts to match the exact color palette (Navy, Blue, Blue-Light, etc.). Extract the inline SVG placeholders into their own sub-components.

Documentation & Readability: Provide detailed docstrings for all utility functions and components (including parameters and expected return values). Add heavy inline commenting to explain complex logic, specifically around the Intersection Observers for the scroll reveal and the state management for the chatbot.

Robustness: Implement comprehensive try-except (try-catch) error handling for the contact form submission logic and the chatbot messaging flow.

Testing & TDD: Scaffold basic automated unit tests for the core components and utility functions to support a Test-Driven Development workflow as we expand the app.

Project Tracking: Create and update a Progress.md file in the root directory to track the state of this conversion across our conversation. Structure all file outputs to support Git version control best practices.

Analyze the attached HTML first, map out your proposed component tree, and wait for my approval before you begin writing the code.