import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  VStack,
  FormControl,
  FormLabel,
  RadioGroup,
  Radio,
  Button,
  Text,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';

interface Question {
  id: number;
  text: string;
  options: string[];
}

interface Survey {
  id: number;
  title: string;
  description: string;
  points: number;
  questions: Question[];
}

export default function SurveyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchSurvey = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`http://localhost:8001/surveys/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSurvey(response.data);
      } catch (error) {
        console.error('Error fetching survey:', error);
        toast({
          title: 'Error',
          description: 'Failed to load survey',
          status: 'error',
          duration: 5000,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSurvey();
  }, [id, toast]);

  const handleSubmit = async () => {
    if (!survey) return;

    // Check if all questions are answered
    const unansweredQuestions = survey.questions.filter(q => !answers[q.id]);
    if (unansweredQuestions.length > 0) {
      toast({
        title: 'Error',
        description: 'Please answer all questions',
        status: 'warning',
        duration: 5000,
      });
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:8001/surveys/${id}/submit`,
        { answers },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast({
        title: 'Success',
        description: `Survey completed! You earned ${survey.points} points!`,
        status: 'success',
        duration: 5000,
      });
      navigate('/surveys');
    } catch (error) {
      console.error('Error submitting survey:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit survey',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Box>Loading...</Box>;
  }

  if (!survey) {
    return <Box>Survey not found</Box>;
  }

  return (
    <Box maxW="800px" mx="auto" p={4}>
      <Heading mb={6}>{survey.title}</Heading>
      <Text mb={6}>{survey.description}</Text>
      <Text mb={6} color="blue.500">Points available: {survey.points}</Text>

      <VStack spacing={6} align="stretch">
        {survey.questions.map((question) => (
          <FormControl key={question.id} isRequired>
            <FormLabel>{question.text}</FormLabel>
            <RadioGroup
              onChange={(value) => setAnswers({ ...answers, [question.id]: value })}
              value={answers[question.id]}
            >
              <VStack align="start" spacing={2}>
                {question.options.map((option, index) => (
                  <Radio key={index} value={option}>
                    {option}
                  </Radio>
                ))}
              </VStack>
            </RadioGroup>
          </FormControl>
        ))}
      </VStack>

      <Button
        mt={8}
        colorScheme="blue"
        onClick={handleSubmit}
        isLoading={submitting}
        loadingText="Submitting"
      >
        Submit Survey
      </Button>
    </Box>
  );
}