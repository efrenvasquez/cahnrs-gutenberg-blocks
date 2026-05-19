const { registerPlugin } = wp.plugins;
const { PluginDocumentSettingPanel } = wp.editPost;
const { useState, useEffect } = wp.element;
const { TextControl } = wp.components;
const { dispatch, select } = wp.data;

const cahnrsPostExternalLink = () => {
  const [externalLink, setExternalLink] = useState('');

  useEffect(() => {
    const postType = select('core/editor').getCurrentPostType(); 
    if (postType === 'post') {
      const postMeta = select('core/editor').getEditedPostAttribute('meta');
      if (postMeta && postMeta._external_link) {
        setExternalLink(postMeta._external_link);
      }
    }
  }, []);

  const updatePostWithLink = (newLink) => {
    if (dispatch) {
      dispatch('core/editor').editPost({ meta: { _external_link: newLink } });
    } else {
      console.error('Dispatch function is not available.');
    }
  };

  const postType = select('core/editor').getCurrentPostType();
  if (postType !== 'post') {
    return null; 
  }

  return (
    <PluginDocumentSettingPanel
      name="cahnrs-post-external-link"
      title="External Link"
      className="cahnrs-post-external-link"
    >
      <div>
        <p>Add the link of the external post below.</p>
        <TextControl
          label="External Link URL"
          value={externalLink}
          onChange={(newValue) => {
            setExternalLink(newValue);
            updatePostWithLink(newValue);
          }}
        />
      </div>
    </PluginDocumentSettingPanel>
  );
};

registerPlugin('cahnrs-post-external-link', {
  render: cahnrsPostExternalLink,
});
