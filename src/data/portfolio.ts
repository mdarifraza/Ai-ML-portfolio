export type ProjectCategory = 'All' | 'Agentic AI' | 'RAG & GenAI' | 'ML & Deep Learning';

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  pushedAt: string;
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
}

export interface GitHubSnapshot {
  username: string;
  syncedAt: string;
  stale?: boolean;
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
}

export interface ProjectItem {
  id: string;
  githubRepo?: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>;
  featured: boolean;
  metric?: string;
  metricLabel?: string;
  description: string;
  architecture: string[];
  stack: string[];
  githubUrl: string;
  liveUrl?: string | null;
  image?: string;
  imageAlt?: string;
  motif?: 'rag' | 'medical' | 'agent' | 'vision' | 'cancer' | 'graph' | 'eval';
  githubMeta?: GitHubRepo;
}

export interface SkillGroup {
  id: string;
  title: string;
  domain: 'Core & ML' | 'GenAI & Agents' | 'Infrastructure';
  skills: string[];
}

export const PROFILE = {
  name: 'Md Arif Raza',
  shortName: 'Arif Raza',
  title: 'AI/ML Engineer',
  specialties: 'Generative AI · RAG · Agentic AI',
  location: 'Hyderabad, India',
  email: 'mdarifcse2025@gmail.com',
  github: 'https://github.com/mdarifraza',
  linkedin: 'https://www.linkedin.com/in/md-arif-raza-a599a2290/',
  tagline:
    'Building production-grade GenAI, RAG & Agentic systems that solve real-world problems.',
  photoUrl: '/profile.jpg',
  fallbackPhotoUrl: '/src/assets/images/arif_profile_portrait_1798372968427.jpg',
} as const;

export const HERO_METRICS = [
  {value: '3,000+', label: 'Enterprise documents indexed'},
  {value: '89.88%', label: 'Agentic RAG evaluation score'},
  {value: '~99.7%', label: 'Invoice extraction accuracy'},
  {value: '10+', label: 'Shipped AI, ML & RAG systems'},
] as const;

export const LIFECYCLE_STAGES = [
  {
    step: '01',
    name: 'Data & Features',
    detail: 'Structured ingestion, preprocessing, SQL pipelines, and exploratory feature engineering.',
  },
  {
    step: '02',
    name: 'ML & Deep Learning',
    detail: 'Classical modeling, SHAP explainability, neural architectures, and Transformers.',
  },
  {
    step: '03',
    name: 'RAG & Grounding',
    detail: 'Hybrid search, query rewriting, multi-query retrieval, reranking, and evaluation.',
  },
  {
    step: '04',
    name: 'Agentic Orchestration',
    detail: 'Stateful LangGraph workflows, tool calling, MCP integrations, and structured outputs.',
  },
  {
    step: '05',
    name: 'APIs & Deployment',
    detail: 'FastAPI services, vector databases, Docker containers, CI/CD, and AWS cloud hosting.',
  },
] as const;

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  highlights: string[];
  metrics: string[];
  stack: string[];
}

export interface EducationItem {
  institution: string;
  location: string;
  degree: string;
  university: string;
  period: string;
  cgpa: string;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'codetechie',
    role: 'AI/ML Engineer Intern',
    company: 'CodeTechie',
    period: 'Apr 2026 – Sep 2026',
    metrics: ['500+ docs', '~90% relevance', '<2s latency', '82% → 89% accuracy'],
    highlights: [
      'Built a RAG chatbot using LangChain, Pinecone, and Groq LLM to answer questions from 500+ documents, with about 90% of answers rated relevant in manual testing.',
      'Created 4 FastAPI endpoints and packaged the models with Docker, keeping response times under 2 seconds.',
      'Improved an existing model’s accuracy from 82% to 89% through feature engineering and hyperparameter tuning.',
    ],
    stack: ['LangChain', 'Pinecone', 'Groq LLM', 'FastAPI', 'Docker'],
  },
  {
    id: 'algonive',
    role: 'Data Science Intern',
    company: 'Algonive',
    period: 'Dec 2025 – Mar 2026',
    metrics: ['20K+ records', '95% reduction in nulls/dupes', '87% accuracy', '2 live projects'],
    highlights: [
      'Cleaned a dataset of 20K+ records with Pandas and reduced missing and duplicate values by 95%.',
      'Trained and compared 3 machine learning models with Scikit-learn; the best model reached 87% accuracy.',
      'Worked on 2 live projects in data analysis and machine learning.',
    ],
    stack: ['Python', 'Pandas', 'Scikit-learn', 'Data Analysis'],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Sandip Institute of Technology and Research Centre',
    location: 'Nashik',
    degree: 'B.E. in Computer Science and Engineering',
    university: 'Savitribai Phule Pune University',
    period: 'Aug 2021 – Jul 2025',
    cgpa: '7.74 / 10',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'programming-data',
    title: 'Programming & Data',
    domain: 'Core & ML',
    skills: ['Python', 'SQL', 'C++', 'NumPy', 'Pandas', 'Matplotlib'],
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning',
    domain: 'Core & ML',
    skills: ['Scikit-learn', 'XGBoost', 'Regression', 'Classification', 'Clustering', 'SHAP'],
  },
  {
    id: 'deep-learning-nlp',
    title: 'Deep Learning & NLP',
    domain: 'Core & ML',
    skills: ['TensorFlow', 'Keras', 'PyTorch', 'CNN', 'LSTM', 'Transformers', 'Hugging Face'],
  },
  {
    id: 'generative-ai',
    title: 'Generative AI',
    domain: 'GenAI & Agents',
    skills: ['LLMs', 'Prompt Engineering', 'Embeddings', 'Function Calling', 'Structured Outputs'],
  },
  {
    id: 'rag',
    title: 'Retrieval-Augmented Generation',
    domain: 'GenAI & Agents',
    skills: [
      'Hybrid Search',
      'Reranking',
      'Multi-Query Retrieval',
      'Query Rewriting',
      'RAG Evaluation',
      'Agentic RAG',
    ],
  },
  {
    id: 'agentic-ai',
    title: 'Agentic AI',
    domain: 'GenAI & Agents',
    skills: ['LangChain', 'LangGraph', 'AI Agents', 'Tool Calling', 'MCP'],
  },
  {
    id: 'backend',
    title: 'Backend Engineering',
    domain: 'Infrastructure',
    skills: ['FastAPI', 'Flask', 'REST APIs'],
  },
  {
    id: 'databases',
    title: 'Databases & Caching',
    domain: 'Infrastructure',
    skills: ['MySQL', 'PostgreSQL', 'Redis'],
  },
  {
    id: 'vector-databases',
    title: 'Vector Databases',
    domain: 'GenAI & Agents',
    skills: ['Pinecone', 'ChromaDB', 'Qdrant'],
  },
  {
    id: 'devops-cloud',
    title: 'DevOps & Cloud',
    domain: 'Infrastructure',
    skills: ['Docker', 'GitHub Actions', 'AWS EC2', 'Amazon ECR'],
  },
  {
    id: 'mlops-llmops',
    title: 'MLOps & LLMOps',
    domain: 'Infrastructure',
    skills: ['MLflow', 'Langfuse'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'enterprise-it-support-agentic-rag',
    githubRepo: 'Enterprise-IT-Support-Agentic-RAG-Copilot',
    title: 'Enterprise IT Support Agentic RAG Copilot',
    subtitle: 'Stateful multi-step troubleshooting assistant over internal documentation',
    category: 'Agentic AI',
    featured: true,
    metric: '89.88%',
    metricLabel: 'Evaluation accuracy · 3,000+ docs',
    description:
      'Production-oriented IT support copilot built with LangGraph and Pinecone. Routes complex tickets through query rewriting, hybrid retrieval, grounded verification, and citation generation across more than 3,000 enterprise support documents.',
    architecture: [
      'Stateful LangGraph decision graph with automated retry and fallback routing',
      'Pinecone semantic indexing combined with metadata filtering across 3,000+ technical docs',
      'Quantitative evaluation pipeline achieving 89.88% answer faithfulness and relevance',
      'Strict source citations and low-confidence escalation guardrails for IT teams',
    ],
    stack: ['LangGraph', 'Pinecone', 'Python', 'FastAPI', 'Hybrid Search', 'RAG Evaluation'],
    githubUrl: 'https://github.com/mdarifraza/Enterprise-IT-Support-Agentic-RAG-Copilot',
    image: '/src/assets/images/project_agentic_rag_1798372968404.jpg',
    imageAlt: 'Isometric layered glass diagram representing the Enterprise IT Support Agentic RAG knowledge graph',
  },
  {
    id: 'multimodal-invoice-intelligence',
    githubRepo: 'Multimodal-Invoice-Intelligence-Agentic-Rag-Platform',
    title: 'Multimodal Invoice Intelligence & Agentic RAG Platform',
    subtitle: 'Automated visual document parsing, validation, and Q&A',
    category: 'RAG & GenAI',
    featured: true,
    metric: '~99.7%',
    metricLabel: 'Extraction accuracy',
    description:
      'End-to-end multimodal document intelligence system capable of parsing complex invoices, reconciling line items with strict JSON schemas, and answering downstream finance questions through an agentic RAG layer.',
    architecture: [
      'Multimodal vision-to-structured-output pipeline producing validated invoice schemas',
      'Automated arithmetic verification and anomaly flagging across totals and taxes',
      'Vectorized invoice store enabling natural-language lookup and cross-document synthesis',
      'Designed for auditability with traceable field-level provenance',
    ],
    stack: ['Multimodal LLMs', 'Agentic RAG', 'Structured Outputs', 'LangGraph', 'Python', 'Vector DB'],
    githubUrl: 'https://github.com/mdarifraza/Multimodal-Invoice-Intelligence-Agentic-Rag-Platform',
    image: '/src/assets/images/project_invoice_intel_1798372968265.jpg',
    imageAlt: 'Layered dark glass sheets aligned by cyan optical scanning beams representing multimodal invoice extraction',
  },
  {
    id: 'customer-churn-prediction',
    githubRepo: 'Customer-Churn-Prediction-using-Machine-Learning-',
    title: 'Customer Churn Prediction using Machine Learning',
    subtitle: 'Explainable retention modeling with tracked experiments',
    category: 'ML & Deep Learning',
    featured: true,
    metric: 'XGBoost + SHAP',
    metricLabel: 'MLflow tracked · Streamlit app',
    description:
      'Complete supervised ML workflow predicting customer churn risk using XGBoost, paired with global and per-customer SHAP explanations, MLflow experiment tracking, and an interactive Streamlit interface for stakeholders.',
    architecture: [
      'End-to-end preprocessing, imbalance handling, and cross-validated model selection',
      'XGBoost classifier instrumented with MLflow run tracking, parameters, and artifacts',
      'SHAP force and summary plots translating probability scores into business drivers',
      'Interactive Streamlit web app supporting live risk inspection and scenario scoring',
    ],
    stack: ['XGBoost', 'SHAP', 'MLflow', 'Scikit-learn', 'Streamlit', 'Pandas'],
    githubUrl: 'https://github.com/mdarifraza/Customer-Churn-Prediction-using-Machine-Learning-',
    image: '/src/assets/images/project_churn_ml_1798372968516.jpg',
    imageAlt: 'Minimalist glass curve sculpture illuminated in cyan representing predictive churn modeling and SHAP attribution',
  },
  {
    id: 'advanced-rag-document-intelligence',
    githubRepo: 'Advanced-RAG-Based-Document-Intelligence-System',
    title: 'Advanced RAG Based Document Intelligence System',
    subtitle: 'Multi-query retrieval and reranking for dense corpora',
    category: 'RAG & GenAI',
    featured: false,
    description:
      'Modular document Q&A pipeline incorporating query rewriting, multi-query expansion, hybrid lexical-dense retrieval, and cross-encoder reranking to minimize hallucinations on technical PDFs.',
    architecture: [
      'Adaptive chunking with overlapping semantic boundaries and source metadata',
      'Hybrid BM25 and dense embedding retrieval fused before reranking',
      'Structured prompt templates constraining answers strictly to retrieved evidence',
    ],
    stack: ['Hybrid Search', 'Reranking', 'Multi-Query Retrieval', 'LangChain', 'Vector DB'],
    githubUrl: 'https://github.com/mdarifraza/Advanced-RAG-Based-Document-Intelligence-System',
    motif: 'rag',
  },
  {
    id: 'medical-chatbot-rag',
    githubRepo: 'AI-Powered-Medical-Chatbot-using-LLMs-RAG',
    title: 'AI-Powered Medical Chatbot using LLMs + RAG',
    subtitle: 'Grounded clinical reference assistant with retrieval guardrails',
    category: 'RAG & GenAI',
    featured: false,
    description:
      'Retrieval-augmented conversational assistant indexing authoritative medical reference texts into a vector database to provide concise, source-grounded informational responses with safety framing.',
    architecture: [
      'Embedding pipeline for medical PDF corpora with citation-friendly chunk retrieval',
      'Fast vector similarity search paired with carefully constrained system instructions',
      'Clean web chat interface built for clear multi-turn medical Q&A',
    ],
    stack: ['LLMs', 'RAG', 'Embeddings', 'Pinecone', 'Flask', 'Python'],
    githubUrl: 'https://github.com/mdarifraza/AI-Powered-Medical-Chatbot-using-LLMs-RAG',
    motif: 'medical',
  },
  {
    id: 'blog-research-ai-agent',
    githubRepo: 'BLOG_RESERACH_AI_AGENT',
    title: 'Blog Research AI Agent',
    subtitle: 'Autonomous topic research and editorial synthesis workflow',
    category: 'Agentic AI',
    featured: false,
    description:
      'Tool-using AI agent designed to gather background material, synthesize key arguments, outline technical narratives, and draft well-structured blog articles from concise research briefs.',
    architecture: [
      'Multi-step agent graph separating web/topic research from editorial drafting',
      'Tool-calling loop for iterative fact collection and outline refinement',
      'Structured markdown output ready for developer publication workflows',
    ],
    stack: ['LangGraph', 'AI Agents', 'Tool Calling', 'LLMs', 'Prompt Engineering'],
    githubUrl: 'https://github.com/mdarifraza/BLOG_RESERACH_AI_AGENT',
    motif: 'agent',
  },
  {
    id: 'plant-disease-prediction',
    githubRepo: 'Plant-Disease-Prediction-using-Deep-Learning',
    title: 'Plant Disease Prediction using Deep Learning',
    subtitle: 'Convolutional image classification for agricultural diagnostics',
    category: 'ML & Deep Learning',
    featured: false,
    description:
      'Computer vision pipeline using convolutional neural networks to detect and classify plant leaf diseases from field imagery, enabling rapid visual diagnostics through a straightforward inference interface.',
    architecture: [
      'Image augmentation and normalization pipeline to improve generalization',
      'CNN architecture trained and evaluated with precision, recall, and confusion matrices',
      'Lightweight inference script prepared for web deployment',
    ],
    stack: ['TensorFlow', 'Keras', 'CNN', 'NumPy', 'Matplotlib'],
    githubUrl: 'https://github.com/mdarifraza/Plant-Disease-Prediction-using-Deep-Learning',
    motif: 'vision',
  },
  {
    id: 'chest-cancer-mlflow',
    githubRepo: 'End-to-End-Chest-Cancer-Classification-using-MLflow',
    title: 'End-to-End Chest Cancer Classification using MLflow',
    subtitle: 'Reproducible medical imaging MLOps pipeline',
    category: 'ML & Deep Learning',
    featured: false,
    description:
      'Structured deep learning project implementing reproducible data ingestion, model training, evaluation, and artifact versioning for chest cancer image classification backed by MLflow tracking.',
    architecture: [
      'Modular config-driven pipeline stages separating ingestion, training, and evaluation',
      'MLflow experiment logging for metrics, hyperparameters, and model registry',
      'Container-ready project structure following clean MLOps engineering standards',
    ],
    stack: ['MLflow', 'TensorFlow', 'CNN', 'Docker', 'Python'],
    githubUrl: 'https://github.com/mdarifraza/End-to-End-Chest-Cancer-Classification-using-MLflow',
    motif: 'cancer',
  },
  {
    id: 'gnn-end-to-end',
    githubRepo: 'GNN_End_to_End',
    title: 'GNN End to End',
    subtitle: 'Graph neural network pipeline for relational representation learning',
    category: 'ML & Deep Learning',
    featured: false,
    description:
      'End-to-end Graph Neural Network workflow covering graph construction, message-passing layers, training loops, evaluation, and inference on structured relational data.',
    architecture: [
      'Node and edge feature preprocessing into PyTorch graph tensors',
      'Message-passing architecture tuned for representation quality and stability',
      'Evaluation notebooks visualizing learned embeddings and prediction performance',
    ],
    stack: ['PyTorch', 'Deep Learning', 'Python', 'NumPy', 'Scikit-learn'],
    githubUrl: 'https://github.com/mdarifraza/GNN_End_to_End',
    motif: 'graph',
  },
  {
    id: 'rag-evaluation-project',
    githubRepo: 'RAG-EVAL-PROJECT',
    title: 'RAG Evaluation Project',
    subtitle: 'Automated benchmarking for retrieval precision and faithfulness',
    category: 'RAG & GenAI',
    featured: false,
    description:
      'Dedicated evaluation harness measuring end-to-end RAG system quality across retrieval recall, context relevance, groundedness, and answer accuracy to guide systematic iteration.',
    architecture: [
      'Curated golden Q&A evaluation datasets mapped to ground-truth source passages',
      'Automated scoring suite comparing chunking, retrieval, and reranking configurations',
      'Observability-ready metrics enabling regression checks before deployment',
    ],
    stack: ['RAG Evaluation', 'Langfuse', 'Python', 'LLMs', 'Hybrid Search'],
    githubUrl: 'https://github.com/mdarifraza/RAG-EVAL-PROJECT',
    motif: 'eval',
  },
];

export const SUGGESTED_CHAT_PROMPTS = [
  'Tell me about Arif’s top Agentic RAG projects',
  'What is his core GenAI & MLOps tech stack?',
  'How can I contact or hire Md Arif Raza?',
  'Explain his invoice intelligence platform',
];
