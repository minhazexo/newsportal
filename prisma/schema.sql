// Prisma schema for News Portal
// Generated from Project to create.md specification

data type User {
  id: ID!
  email: String!
  name: String!
  avatarUrl: String?
  role: UserRole
  createdAt: DateTime!
  updatedAt: DateTime!
}

enum UserRole {
  ADMIN
  EDITOR
  AUTHOR
  SUBScriber
}

model User {
  id(String!) @id
  email(String!) @unique
  name(String!) @db.String
  avatarUrl(String?) @db.String
  role(UserRole) @db.Relation
  createdAt(DateTime!) @db.DateTime
  updatedAt(DateTime!) @db.DateTime
}

model Article {
  id(String!) @id
  title(String!) @db.String
  slug(String!) @db.String @unique
  content(String!) @db.Text
  authorId(String!) @db.Relation(fields: { userId: User.id })
  categoryId(String!) @db.Relation(fields: { categoryId: Category.id })
  tags(String[]) @db.Relation(through: deptArticleTags, fields: { articleId: Article.id })
  publishedAt(DateTime!) @db.DateTime
  readTime(Number!) @db.Float
  createdAt(DateTime!) @db.DateTime
  updatedAt(DateTime!) @db.DateTime
  featuredImage(String?) @db.String
  videoUrl(String?) @db.String
}

model Category {
  id(String!) @id
  name(String!) @db.String
  slug(String!) @db.String @unique
  description(String?) @db.Text
  articles(Article*) @db.Relation
}

model Tag {
  id(String!) @id
  name(String!) @db.String
  articles(Article*) @db.Relation
}

model Comment {
  id(String!) @id
  content(String!) @db.Text
  articleId(String!) @db.Relation(fields: { articleId: Article.id })
  authorId(String!) @db.Relation(fields: { userId: User.id })
  createdAt(DateTime!) @db.DateTime
  updatedAt(DateTime!) @db.DateTime
}

model Subscription {
  id(String!) @id
  userId(String!) @db.Relation(fields: { userId: User.id })
  plan(String!) @db.String
  status(String!) @db.String
  createdAt(DateTime!) @db.DateTime
}

model Bookmark {
  id(String!) @id
  userId(String!) @db.Relation(fields: { userId: User.id })
  articleId(String!) @db.Relation(fields: { articleId: Article.id })
  createdAt(DateTime!) @db.DateTime
}

model NewsletterSubscriber {
  id(String!) @id
  userId(String!) @db.Relation(fields: { userId: User.id })
  email(String!) @db.String
  subscribedAt(DateTime!) @db.DateTime
}

model MediaAsset {
  id(String!) @id
  title(String!) @db.String
  fileUrl(String!) @db.String
  altText(String?) @db.Text
  articleId(String?) @db.Relation(fields: { articleId: Article.id })
  uploadedBy(String!) @db.Relation(fields: { userId: User.id })
  createdAt(DateTime!) @db.DateTime
}

model LiveUpdate {
  id(String!) @id
  title(String!) @db.String
  content(String!) @db.Text
  articleId(String!) @db.Relation(fields: { articleId: Article.id })
  publishedAt(DateTime!) @db.DateTime
  updatedAt(DateTime!) @db.DateTime
}

model Notification {
  id(String!) @id
  userId(String!) @db.Relation(fields: { userId: User.id })
  type(String!) @db.String
  title(String!) @db.String
  message(String!) @db.Text
  readBoolean(@db.Boolean)
  createdAt(DateTime!) @db.DateTime
}

model Department {
  id(String!) @id
  name(String!) @db.String
  slug(String!) @db.String @unique
  articles(Article*) @db.Relation
}

type deptArticleTags = {
  articleId: Article.id
}
