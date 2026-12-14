<!--
  Edit this file to update your website. Both versions read from it:
    - the 3D interactive world at /world/
    - the 90s retro site at /retro

  Format rules:
    - "# Name" sets your name; "key: value" lines near the top set tagline/photo.
    - "## About" — plain paragraphs, separated by blank lines.
    - "## Research Interests" — each "### Title" followed by its description.
    - "## Publications" — each "### Title" followed by "venue:", "authors:",
      "description:", and one or more "link: Label | URL" lines.
    - "## Links" — "- Label | URL" bullets.
-->

# Isadora White

tagline: PhD Student · UC San Diego
photo: /images/headshot.jpg

## About

Hi! I am a PhD Student at UC San Diego advised by [Taylor Berg-Kirkpatrick](https://cseweb.ucsd.edu/~tberg/). In summer of 2025, I interned at Microsoft Research with the Froggy team and currently I am a part-time intern with [Marc-Alexandre Côté](https://www.microsoft.com/en-us/research/people/macote/) and [Eric Yuan](https://xingdi-eric-yuan.github.io/). Previously, I did my undergrad at UC Berkeley in Computer Science and Applied Mathematics where I was advised by [Sergey Levine](https://people.eecs.berkeley.edu/~svlevine/).

My current research focuses on the societal impacts of AI through the lens of human-AI collaboration and AI security. My recent co-first author paper [How LLMs Distort Our Written Language](https://arxiv.org/abs/2603.18161) was highlighted in [NBC News](https://www.nbcnews.com/tech/tech-news/ai-changing-style-substance-human-writing-study-finds-rcna263789) and [Psychology Today](https://www.psychologytoday.com/us/blog/emotional-behavior-behavioral-emotions/202603/llms-and-the-blandification-of-writing), and I gave an invited talk at the AI Stories Workshop in Norway. My other research on AI security, language model training and multi-cultural NLP has been published in ICLR, ICML and EMNLP.

I am extremely grateful to have been able to collaborate with many amazing researchers during my PhD such as [Marwa Abdulhai](https://abdulhaim.github.io/), [Natasha Jaques](https://natashajaques.ai/), [Max Kleiman-Weiner](https://faculty.washington.edu/maxkw/), [Alessandro Sordoni](https://www.microsoft.com/en-us/research/people/alsordon/), [Lucas Pagé-Caccia](https://lucascaccia.com/), [Zhengyan Shi](https://www.microsoft.com/en-us/research/people/zhengyanshi/), [Minseon Kim](https://www.microsoft.com/en-us/research/people/minseonkim/), [Rose Yu](https://roseyu.com/), [Lera Boroditsky](http://language.ucsd.edu/), and [Loris D'Antoni](https://cseweb.ucsd.edu/~ldantoni/) and am always open to thoughtful collaborations. Please send me an email if you want to collaborate!!

## Research Interests

### Human-AI Collaboration
Quantifying the effect that LLMs have on humans and designing LLMs that can collaborate better with people.  [How LLMs Distort Our Written Language](https://arxiv.org/abs/2603.18161), and [Communicate to Play](https://arxiv.org/abs/2408.04900), [MINDcraft](https://mindcraft-minecollab.github.io/).

### AI Security
Developing methods to trace AI scammers, track API changes and make vibe coding more secure. [Black-Box Forensics](https://arxiv.org/abs/2606.22698) and [SecureVibe](https://arxiv.org/abs/2609.38606).

### Coding Agents
Designing agents that can reason about complex repositories and resolve real software bugs. [BugPilot](https://arxiv.org/abs/2510.19898v2), [Gistify](https://arxiv.org/abs/2510.26790), and [FrogNano](https://arxiv.org/abs/2609.07925).


## Publications

### Zephyrus-R1: Agentic Reinforcement Learning for Weather Reporting
venue: arXiv, 2026
authors: Fengfei Yu, Marshall Fisher, Isadora White, Sumanth Varambally, Yasaman Jafari, Shivam Yadav, Samuel M. Bartlett, Shawn Roj, Benjamin J. Moore, Michael D. Warner, Luyu Han, Zhirui Xia, Duncan Watson-Parris, Taylor Berg-Kirkpatrick, Yian Ma, Rose Yu
description: Applies agentic reinforcement learning to writing natural-language weather forecast reports, a domain where outputs can't easily be checked against a ground-truth answer.
link: Paper | https://arxiv.org/abs/2610.25625

### Visual Abstention in Unified Multimodal Models
venue: arXiv, 2026
authors: Chufan Shi, Cheng Yang, Tiannuo Yang, Isadora White, Yiwei Chen, Taylor Berg-Kirkpatrick, Xuezhe Ma
description: Formalizes visual abstention: a unified multimodal model should recognize when a requested visual edit is impossible, say so, and decline to generate it.
link: Paper | https://arxiv.org/abs/2610.07887
link: Website | https://visual-abstention.github.io

### SecureVibe: Making Vibe Coding More Secure
venue: arXiv, 2026
authors: Danqing Wang, Baolin Peng, Zhepei Wei, Isadora White, Wenlin Yao, Hao Cheng, Qianhui Wu, Minseon Kim, Xingdi Yuan, Lei Li, Jianfeng Gao
description: Studies methods for improving security in AI-assisted vibe coding.
link: Paper | https://arxiv.org/abs/2609.38606

### FrogNano: Training a 4B Coding Agent via Online Task Synthesis
venue: arXiv, 2026
authors: Minseon Kim, Zhengyan Shi, Emiliano Penaloza, Christopher Cui, Roger Creus Castanyer, Maryam Hashemzadeh, Isadora White, Jonathan Light, Jeonghye Kim, Matheus Pereira, Darya Moldavskaya, Chinmay Singh, Fabio Vera, Baolin Peng, Xingdi Yuan, Marc-Alexandre Côté, Alessandro Sordoni
description: Trains a 4B coding agent through online task synthesis.
link: Paper | https://arxiv.org/abs/2609.07925

### Black-Box Forensics for Conversational LLM Agents
venue: HAIPS@COLM
authors: Isadora White, Yasaman Jafari, Taylor Berg-Kirkpatrick
description: Develops black-box forensic methods for analyzing conversational LLM agents.
link: Paper | https://arxiv.org/abs/2606.22698
link: HAIPS | https://haips.com/

### Gistify: Codebase-Level Understanding via Runtime Execution
venue: ICLR 2026
authors: Hyunji Lee, Minseon Kim, Chinmay Singh, Matheus Pereira, Atharv Sonwane, Isadora White, Elias Stengel-Eskin, Mohit Bansal, Zhengxiang Shi, Alessandro Sordoni, Marc-Alexandre Côté, Eric Yuan, Lucas Caccia
description: Advanced codebase-level reasoning by using runtime execution signals to improve agent understanding and debugging performance.
link: Paper | https://arxiv.org/abs/2510.26790
link: Blog | https://microsoft.github.io/debug-gym/blog/2025/10/gistify/

### How LLMs Distort Our Written Language
venue: AIWILD@ICLR 2026
authors: Marwa Abdulhai, Isadora White, Yanming Wan, Ibrahim Qureshi, Joel Z Leibo, Max Kleiman-Weiner, Natasha Jaques
description: Studies how LLM-generated text changes patterns in written language.
link: Paper | https://arxiv.org/abs/2603.18161
link: NBC News | https://www.nbcnews.com/tech/tech-news/ai-changing-style-substance-human-writing-study-finds-rcna263789
link: Psychology Today | https://www.psychologytoday.com/us/blog/emotional-behavior-behavioral-emotions/202603/llms-and-the-blandification-of-writing

### BugPilot: Complex Bug Generation for Efficient Training of SWE Agents
venue: arXiv, 2025
authors: Atharv Sonwane, Isadora White, Hyunji Lee, Matheus Pereira, Lucas Caccia, Minseon Kim, Zhengyan Shi, Chinmay Singh, Alessandro Sordoni, Marc-Alexandre Côté, Xingdi Yuan
description: Co-led the RL training pipeline for SWE agents trained on realistic, BugPilot-generated bugs across 32B and 14B models.
link: Paper | https://arxiv.org/abs/2510.19898v2
link: Blog | https://microsoft.github.io/debug-gym/blog/2025/10/bug-pilot/

### Blocks, Bots, and Bottlenecks: Studying Real-time and Adaptive Multi-Agent LLM Collaboration
venue: NeurIPS 2025 Workshop on Bridging Language, Agent, and World Models for Reasoning and Planning
authors: Isadora White, Kolby Nottingham, Max Robinson, Ayush Parasbhai Maniar, Mehul Maheshwari, Hansen Lillemark, Lianhui Qin, Prithviraj Ammanabrolu
description: Studies real-time, adaptive collaboration among multiple LLM agents.
link: Scholar | https://scholar.google.com/citations?view_op=view_citation&hl=en&user=EasQLsAAAAAJ&citation_for_view=EasQLsAAAAAJ:YsMSGLbcyi4C

### LMRL Gym: Benchmarks for Multi-Turn Reinforcement Learning with Language Models
venue: ICML 2025
authors: Marwa Abdulhai, Isadora White, Charlie Snell, Charles Sun, Joey Hong, Yuexiang Zhai, Kelvin Xu, Sergey Levine
description: Created benchmark tasks to evaluate multi-turn RL algorithms in language-intensive environments.
link: Paper | https://arxiv.org/abs/2311.18232
link: Website | https://lmrl-gym.github.io/

### Communicate to Play: Pragmatic Reasoning for Efficient Cross-Cultural Communication
venue: Findings of EMNLP 2024
authors: Isadora White, Sashrika Pandey, Michelle Pan
description: Studied pragmatic communication in Codenames and proposed methods for stronger cross-cultural coordination.
link: Paper | https://arxiv.org/abs/2408.04900
link: Code | https://github.com/icwhite/codenames

## Links

- Email | mailto:i2white@ucsd.edu
- CV | /data/12012025CV.pdf
- Google Scholar | https://scholar.google.com/citations?user=EasQLsAAAAAJ&hl=en
- X | https://twitter.com/isadorcw
- GitHub | https://github.com/icwhite/
