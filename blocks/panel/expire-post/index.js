const { registerPlugin } = wp.plugins;
const { PluginDocumentSettingPanel } = wp.editPost;
const { useState, useEffect } = wp.element;
const { DateTimePicker, Button } = wp.components;
const { dispatch, select } = wp.data;

const CAHNRSPostExpirationDate = () => {
    const [expirationDate, setExpirationDate] = useState('');

    useEffect(() => {
        const postType = select('core/editor').getCurrentPostType();
        if (postType) {
            const postMeta = select('core/editor').getEditedPostAttribute('meta');
            if (postMeta && postMeta._expiration_date) {
                setExpirationDate(postMeta._expiration_date);
            }
        }
    }, []);

    const updatePostWithExpirationDate = (newDate) => {
        if (dispatch) {
            dispatch('core/editor').editPost({ meta: { _expiration_date: newDate } });
        } else {
            console.error('Dispatch function is not available.');
        }
    };

    const clearExpirationDate = () => {
        setExpirationDate('');
        updatePostWithExpirationDate('');
    };

    const formatExpirationDate = (dateString) => {
        const dateObj = new Date(dateString);
        const formattedDate = `${dateObj.getMonth() + 1}-${dateObj.getDate()}-${dateObj.getFullYear()} at ${dateObj.getHours()}:${dateObj.getMinutes().toString().padStart(2, '0')}`;
        return formattedDate;
    };

    const displayMessage = expirationDate ? (
        <p>Expiration is set to {formatExpirationDate(expirationDate)}</p>
    ) : (
        <p>No expiration date set.</p>
    );

    if (!cahnrsSettings.expirePostsEnabled) {
        return null;
    }

    return (
        <PluginDocumentSettingPanel
            name="cahnrs-post-expiration-date"
            title="Expiration Date"
            className="cahnrs-post-expiration-date"
        >
            <div>
                <p>Set or clear the expiration date for this post. Post will be changed to "Draft" once it expires.</p>
                <DateTimePicker
                    currentDate={expirationDate}
                    onChange={(newDate) => {
                        setExpirationDate(newDate);
                        updatePostWithExpirationDate(newDate);
                    }}
                />
                {displayMessage}
                {expirationDate && (
                    <Button isLink onClick={clearExpirationDate}>
                        Clear Expiration Date
                    </Button>
                )}
            </div>
        </PluginDocumentSettingPanel>
    );
};

registerPlugin('cahnrs-post-expiration-date', {
    render: CAHNRSPostExpirationDate,
});
