import { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Card,
  CardHeader,
  CardBody,
} from '@chakra-ui/react';
import axios from 'axios';
import { useAuth } from '../App';

interface CompletedSurvey {
  id: number;
  title: string;
  points: number;
  completedAt: string;
}

export default function UserDashboard() {
  const { user } = useAuth();
  const [completedSurveys, setCompletedSurveys] = useState<CompletedSurvey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:8001/surveys/completed', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCompletedSurveys(response.data);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return <Box>Loading...</Box>;
  }

  const totalPoints = completedSurveys.reduce((sum, survey) => sum + survey.points, 0);
  const surveysThisMonth = completedSurveys.filter(survey => {
    const completedDate = new Date(survey.completedAt);
    const now = new Date();
    return completedDate.getMonth() === now.getMonth() &&
           completedDate.getFullYear() === now.getFullYear();
  });

  return (
    <Box>
      <Heading mb={6}>Your Dashboard</Heading>
      
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={8}>
        <Stat>
          <StatLabel>Total Points</StatLabel>
          <StatNumber>{user?.points || 0}</StatNumber>
          <StatHelpText>Lifetime earnings</StatHelpText>
        </Stat>
        
        <Stat>
          <StatLabel>Surveys Completed</StatLabel>
          <StatNumber>{completedSurveys.length}</StatNumber>
          <StatHelpText>Total surveys</StatHelpText>
        </Stat>
        
        <Stat>
          <StatLabel>This Month</StatLabel>
          <StatNumber>{surveysThisMonth.length}</StatNumber>
          <StatHelpText>Surveys completed</StatHelpText>
        </Stat>
      </SimpleGrid>

      <VStack spacing={4} align="stretch">
        <Heading size="md" mb={4}>Recent Activity</Heading>
        {completedSurveys.map((survey) => (
          <Card key={survey.id}>
            <CardHeader>
              <Heading size="sm">{survey.title}</Heading>
            </CardHeader>
            <CardBody>
              <Text>Points earned: {survey.points}</Text>
              <Text>Completed: {new Date(survey.completedAt).toLocaleDateString()}</Text>
            </CardBody>
          </Card>
        ))}
      </VStack>
    </Box>
  );
}