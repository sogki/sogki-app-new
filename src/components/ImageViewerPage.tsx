import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseImageViewerPayload } from '../utils/imageLinks';
import { MediaLightbox } from './MediaLightbox';

/** Legacy route. New opens stay on the graphic design page. */
export const ImageViewerPage: React.FC = () => {
  const navigate = useNavigate();
  const { imageLinks, startIndex } = useMemo(
    () => parseImageViewerPayload(window.location.search),
    []
  );

  return (
    <MediaLightbox
      links={imageLinks}
      startIndex={startIndex}
      onClose={() => navigate('/graphic-design')}
    />
  );
};
