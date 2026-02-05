import { Helmet } from 'react-helmet-async';

interface MetaProps {
  title: string;
  description?: string;
}

const Meta = ({ title, description = 'Mini ATS System' }: MetaProps) => {
  return (
    <Helmet>
      <title>{title} | Mini ATS</title>
      <meta name="description" content={description} />
    </Helmet>
  );
};

export default Meta;
