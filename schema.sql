-- Fase 1: Setup Database & Role Management (PostgreSQL/MySQL Schema) --
-- Relasi (ERD):
-- Users (1) -> (N) Articles : Penulis menulis banyak artikel
-- Categories (1) -> (N) Articles : Satu kategori memiliki banyak artikel (asumsi 1-to-many sederhana, bisa N-to-N pakai tabel di tengah)
-- Articles (1) -> (N) Views : Satu artikel memiliki banyak catatan view per hari
-- Users (1) -> (N) Earnings : Satu kontributor memiliki banyak catatan transaksi pendapatan/withdraw

CREATE TABLE Users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) CHECK (role IN ('Admin', 'Editor', 'Contributor', 'Reader')) DEFAULT 'Reader',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE Articles (
    id SERIAL PRIMARY KEY,
    author_id INTEGER REFERENCES Users(id) ON DELETE SET NULL,
    category_id INTEGER REFERENCES Categories(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    content TEXT NOT NULL,
    thumbnail VARCHAR(255),
    status VARCHAR(50) CHECK (status IN ('draft', 'pending', 'published')) DEFAULT 'draft',
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ArticleViews (
    id SERIAL PRIMARY KEY,
    article_id INTEGER REFERENCES Articles(id) ON DELETE CASCADE,
    view_date DATE NOT NULL,
    unique_views INTEGER DEFAULT 0,
    UNIQUE(article_id, view_date)
);

CREATE TABLE Earnings (
    id SERIAL PRIMARY KEY,
    contributor_id INTEGER REFERENCES Users(id) ON DELETE CASCADE,
    amount DECIMAL(15,2) NOT NULL,
    transaction_type VARCHAR(50) CHECK (transaction_type IN ('credit', 'withdraw')) NOT NULL,
    status VARCHAR(50) CHECK (status IN ('pending', 'completed', 'failed')) DEFAULT 'completed',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE ArticleTags (
    article_id INTEGER REFERENCES Articles(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES Tags(id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, tag_id)
);
