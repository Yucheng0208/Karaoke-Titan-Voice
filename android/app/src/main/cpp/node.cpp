// Runs Node.js on the calling thread until the app ends.
#include <android/log.h>
#include <jni.h>
#include <unistd.h>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <thread>
#include <vector>
#include "node.h"

// What Node.js prints goes to the system's log.
static void forwardOutput() {
  static int ends[2];
  if (pipe(ends)) return;
  setvbuf(stdout, nullptr, _IOLBF, 0);
  setvbuf(stderr, nullptr, _IONBF, 0);
  dup2(ends[1], STDOUT_FILENO);
  dup2(ends[1], STDERR_FILENO);
  std::thread([] {
    FILE* in = fdopen(ends[0], "r");
    char line[2048];
    while (fgets(line, sizeof line, in)) __android_log_write(ANDROID_LOG_INFO, "KTV", line);
  }).detach();
}

extern "C" JNIEXPORT jint JNICALL
Java_io_github_yucheng0208_ktv_Node_run(JNIEnv* env, jclass, jobjectArray environment, jobjectArray arguments) {
  auto texts = [env](jobjectArray from) {
    std::vector<std::string> out;
    for (jsize i = 0; i < env->GetArrayLength(from); i++) {
      auto item = static_cast<jstring>(env->GetObjectArrayElement(from, i));
      const char* chars = env->GetStringUTFChars(item, nullptr);
      out.emplace_back(chars);
      env->ReleaseStringUTFChars(item, chars);
      env->DeleteLocalRef(item);
    }
    return out;
  };
  for (const std::string& entry : texts(environment)) {
    const size_t at = entry.find('=');
    setenv(entry.substr(0, at).c_str(), entry.substr(at + 1).c_str(), 1);
  }
  forwardOutput();
  // Node.js wants its arguments next to each other in memory.
  std::string all;
  std::vector<size_t> starts;
  for (const std::string& argument : texts(arguments)) {
    starts.push_back(all.size());
    all += argument + '\0';
  }
  std::vector<char*> argv;
  for (size_t at : starts) argv.push_back(&all[at]);
  return node::Start(static_cast<int>(argv.size()), argv.data());
}
