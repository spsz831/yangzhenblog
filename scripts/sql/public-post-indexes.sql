CREATE INDEX IF NOT EXISTS posts_status_published_idx ON posts(status, published_at, id);
CREATE INDEX IF NOT EXISTS posts_categories_category_idx ON posts_to_categories(category_id, post_id);
CREATE INDEX IF NOT EXISTS posts_tags_tag_idx ON posts_to_tags(tag_id, post_id);
PRAGMA optimize;
