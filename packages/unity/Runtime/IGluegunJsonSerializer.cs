namespace Buttersoft.Gluegun
{
    public interface IGluegunJsonSerializer
    {
        string Serialize<T>(T value);
        T Deserialize<T>(string json);
    }
}
