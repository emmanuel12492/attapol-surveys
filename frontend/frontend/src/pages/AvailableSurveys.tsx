import { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  SimpleGrid,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Text,
  Button,
  Badge,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import axios from 'axios';

interface Survey {
  id: number;
  title: string;
  description: string;
  points: number;
  completed: boolean;
}

export default function AvailableSurveys() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSurveys = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:8001/surveys/available', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSurveys(response.data);
      } catch (error) {
        console.error('Error fetching surveys:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSurveys();
  }, []);

  if (loading) {
    return <Box>Loading...</Box>;
  }

  return (
    <Box>
      <Heading mb={6}>Available Surveys</Heading>
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
        {surveys.map((survey) => (
          <Card key={survey.id}>
            <CardHeader>
              <Heading size="md">{survey.title}</Heading>
              <Badge colorScheme={survey.completed ? 'green' : 'blue'} ml={2}>
                {survey.completed ? 'Completed' : 'Available'}
              </Badge>
            </CardHeader>
            <CardBody>
              <Text>{survey.description}</Text>
            </CardBody>
            <CardFooter>
              <Button
                as={RouterLink}
                to={`/surveys/${survey.id}`}
                colorScheme="blue"
                isDisabled={survey.completed}
              >
                {survey.completed ? 'Completed' : `Take Survey (${survey.points} points)`}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </SimpleGrid>
    </Box>
  );
}